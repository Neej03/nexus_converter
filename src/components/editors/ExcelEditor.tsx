import React, { useState } from 'react';
import type { NexusFile } from '../../types';
import { 
  Plus, Trash2, ArrowUpDown, BarChart3, 
  FileSpreadsheet, Sparkles
} from 'lucide-react';

interface ExcelEditorProps {
  file: NexusFile;
  onChange: (updates: Partial<NexusFile>) => void;
}

interface Sheet {
  name: string;
  grid: { [cellId: string]: string }; // "A1" -> "=SUM(B1:B5)" or "100"
}

const ExcelEditor: React.FC<ExcelEditorProps> = ({ file, onChange }) => {
  const [sheets, setSheets] = useState<Sheet[]>([
    {
      name: 'Sheet 1',
      grid: {
        A1: 'Monthly Sales', A2: 'Q1 Target', A3: 'Revenues', A4: 'Direct Costs', A5: 'Operating Profit',
        B1: 'January', B2: '50000', B3: '65200', B4: '35000', B5: '=B3-B4',
        C1: 'February', C2: '52000', C3: '58100', C4: '31200', C5: '=C3-C4',
        D1: 'March', D2: '55000', D3: '71400', D4: '38000', D5: '=D3-D4',
        E1: 'Totals', E2: '=SUM(B2:D2)', E3: '=SUM(B3:D3)', E4: '=SUM(B4:D4)', E5: '=SUM(B5:D5)'
      }
    },
    { name: 'Sheet 2', grid: {} }
  ]);
  const [activeSheetIdx, setActiveSheetIdx] = useState<number>(0);


  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  
  // Sorting/filtering column
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Chart config
  const [showChart, setShowChart] = useState(false);

  const activeSheet = sheets[activeSheetIdx] || sheets[0];

  const columns = Array.from({ length: 10 }, (_, i) => String.fromCharCode(65 + i)); // A to J
  const rows = Array.from({ length: 20 }, (_, i) => i + 1); // 1 to 20

  // Expression Evaluator
  const evaluateCell = (cellId: string, visited: Set<string> = new Set()): string => {
    const rawVal = activeSheet.grid[cellId] || '';
    if (!rawVal.startsWith('=')) return rawVal;
    if (visited.has(cellId)) return '#CIRCULAR!';
    
    visited.add(cellId);
    const expression = rawVal.substring(1).toUpperCase();

    try {
      // Handle SUM
      if (expression.startsWith('SUM(')) {
        const range = expression.substring(4, expression.length - 1);
        const cellIds = getCellsInRange(range);
        let sum = 0;
        cellIds.forEach((cid) => {
          const val = parseFloat(evaluateCell(cid, new Set(visited)));
          if (!isNaN(val)) sum += val;
        });
        return sum.toString();
      }

      // Handle AVERAGE
      if (expression.startsWith('AVERAGE(')) {
        const range = expression.substring(8, expression.length - 1);
        const cellIds = getCellsInRange(range);
        let sum = 0;
        let count = 0;
        cellIds.forEach((cid) => {
          const val = parseFloat(evaluateCell(cid, new Set(visited)));
          if (!isNaN(val)) {
            sum += val;
            count++;
          }
        });
        return count > 0 ? (sum / count).toFixed(2) : '0';
      }

      // Handle simple math formula e.g. B3-B4
      if (expression.includes('-') || expression.includes('+') || expression.includes('*') || expression.includes('/')) {
        let parsedExpr = expression;
        // Find cell references (e.g. B3, C10)
        const cellRefs = expression.match(/[A-Z][0-9]+/g) || [];
        cellRefs.forEach((ref) => {
          const val = parseFloat(evaluateCell(ref, new Set(visited)));
          parsedExpr = parsedExpr.replace(new RegExp(ref, 'g'), isNaN(val) ? '0' : val.toString());
        });
        // Evaluate the mathematical formula safely
        const result = new Function(`return ${parsedExpr}`)();
        return isNaN(result) ? '#VALUE!' : result.toString();
      }
    } catch (e) {
      return '#ERR!';
    }
    
    return rawVal;
  };

  const getCellsInRange = (range: string): string[] => {
    const parts = range.split(':');
    if (parts.length !== 2) return [parts[0]];
    const startCell = parts[0];
    const endCell = parts[1];

    const startCol = startCell.charCodeAt(0);
    const startRow = parseInt(startCell.substring(1));
    const endCol = endCell.charCodeAt(0);
    const endRow = parseInt(endCell.substring(1));

    const result = [];
    for (let c = Math.min(startCol, endCol); c <= Math.max(startCol, endCol); c++) {
      for (let r = Math.min(startRow, endRow); r <= Math.max(startRow, endRow); r++) {
        result.push(String.fromCharCode(c) + r);
      }
    }
    return result;
  };

  const selectCell = (cellId: string) => {
    setSelectedCell(cellId);
    setInputValue(activeSheet.grid[cellId] || '');
  };

  const startEditCell = (cellId: string) => {
    setSelectedCell(cellId);
    setEditingCell(cellId);
    setInputValue(activeSheet.grid[cellId] || '');
  };

  const handleCellBlur = () => {
    if (!editingCell) return;
    const updatedGrid = { ...activeSheet.grid, [editingCell]: inputValue };
    const updatedSheets = sheets.map((s, idx) => 
      idx === activeSheetIdx ? { ...s, grid: updatedGrid } : s
    );
    setSheets(updatedSheets);
    setEditingCell(null);
  };

  const handleFormulaInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (selectedCell) {
      const updatedGrid = { ...activeSheet.grid, [selectedCell]: val };
      const updatedSheets = sheets.map((s, idx) => 
        idx === activeSheetIdx ? { ...s, grid: updatedGrid } : s
      );
      setSheets(updatedSheets);
    }
  };

  const handleSortColumn = (col: string) => {
    // Sort rows based on column values (A to J)
    const order = sortCol === col && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortCol(col);
    setSortOrder(order);

    // Collect all cell records in this column, sort, then rearrange grid row by row
    // In our simplified spreadsheet, we sort row data (row 2 down, assuming row 1 is headers)
    const rowsToSort = rows.slice(1);
    const sorted = [...rowsToSort].sort((rA, rB) => {
      const valA = parseFloat(evaluateCell(`${col}${rA}`));
      const valB = parseFloat(evaluateCell(`${col}${rB}`));
      const isNumA = !isNaN(valA);
      const isNumB = !isNaN(valB);

      if (isNumA && isNumB) {
        return order === 'asc' ? valA - valB : valB - valA;
      }
      // String sorting fallback
      const strA = (activeSheet.grid[`${col}${rA}`] || '').toLowerCase();
      const strB = (activeSheet.grid[`${col}${rB}`] || '').toLowerCase();
      return order === 'asc' 
        ? strA.localeCompare(strB) 
        : strB.localeCompare(strA);
    });

    // Create a new grid swapping the rows
    const newGrid = { ...activeSheet.grid };
    rowsToSort.forEach((origRow, idx) => {
      const sortedRow = sorted[idx];
      // Swap all column fields for these rows
      columns.forEach((c) => {
        newGrid[`${c}${origRow}`] = activeSheet.grid[`${c}${sortedRow}`] || '';
      });
    });

    const updatedSheets = sheets.map((s, idx) => 
      idx === activeSheetIdx ? { ...s, grid: newGrid } : s
    );
    setSheets(updatedSheets);
  };

  const addTab = () => {
    const nextIdx = sheets.length + 1;
    const updated = [...sheets, { name: `Sheet ${nextIdx}`, grid: {} }];
    setSheets(updated);
    onChange({ pagesCount: updated.length });
  };

  const deleteTab = (idx: number) => {
    if (sheets.length <= 1) return;
    const updated = sheets.filter((_, i) => i !== idx);
    setSheets(updated);
    onChange({ pagesCount: updated.length });
    setActiveSheetIdx(0);
  };

  // Generate simple chart based on data in rows 3-5 (Revenues, Costs, Profit)
  const chartData = [
    { label: 'Jan', revenue: parseFloat(evaluateCell('B3')) || 0, cost: parseFloat(evaluateCell('B4')) || 0 },
    { label: 'Feb', revenue: parseFloat(evaluateCell('C3')) || 0, cost: parseFloat(evaluateCell('C4')) || 0 },
    { label: 'Mar', revenue: parseFloat(evaluateCell('D3')) || 0, cost: parseFloat(evaluateCell('D4')) || 0 }
  ];

  const maxVal = Math.max(...chartData.flatMap((d) => [d.revenue, d.cost])) || 100;

  return (
    <div className="flex flex-col h-full bg-[#0c0d14] overflow-hidden rounded-xl border border-white/5">
      
      {/* Spreadsheet Formula Bar & Toolbar */}
      <div className="flex flex-col p-3 bg-[#0f111a] border-b border-white/5 gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
            <button 
              onClick={() => setShowChart(!showChart)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all ${
                showChart ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Toggle Chart View
            </button>
          </div>

          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-2">
            <span className="flex items-center gap-1 text-slate-400">
              <Sparkles className="w-3 h-3 text-yellow-400" />
              Formula helper:
            </span>
            <span>=SUM(B2:D2)</span>
            <span>|</span>
            <span>=B3-B4</span>
          </div>
        </div>

        {/* Formula Input */}
        <div className="flex items-center gap-2 mt-1">
          <div className="w-12 h-8 rounded bg-white/5 border border-white/5 flex items-center justify-center text-xs font-mono font-bold text-indigo-400">
            {selectedCell || '--'}
          </div>
          <div className="text-xs text-slate-400 font-bold font-mono">fx:</div>
          <input 
            type="text"
            value={inputValue}
            onChange={handleFormulaInputChange}
            disabled={!selectedCell}
            placeholder={selectedCell ? "Enter value or formula (e.g. =SUM(B2:B4))" : "Select a cell to start writing"}
            className="flex-1 px-3 py-1.5 rounded bg-white/5 border border-white/5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>
      </div>

      {/* Main Grid Workspace & Chart */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Spreadsheet Grid */}
        <div className="flex-1 overflow-auto bg-[#08090e] p-4 relative">
          <table className="border-collapse w-full text-xs text-slate-300 font-mono">
            <thead>
              <tr>
                <th className="bg-[#121522] border border-white/5 w-10 h-6 text-center text-[10px] text-slate-500"></th>
                {columns.map((col) => (
                  <th 
                    key={col} 
                    onClick={() => handleSortColumn(col)}
                    className="bg-[#121522] border border-white/5 w-24 h-6 text-center text-[10px] text-slate-400 font-bold hover:bg-white/5 hover:text-white cursor-pointer select-none relative group"
                  >
                    <div className="flex items-center justify-center gap-1">
                      {col}
                      <ArrowUpDown className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row}>
                  <td className="bg-[#121522] border border-white/5 h-7 text-center font-bold text-[9px] text-slate-500 select-none">
                    {row}
                  </td>
                  {columns.map((col) => {
                    const cellId = `${col}${row}`;
                    const rawVal = activeSheet.grid[cellId] || '';
                    const evalVal = evaluateCell(cellId);
                    const isFormula = rawVal.startsWith('=');
                    const isSelected = selectedCell === cellId;
                    const isEditing = editingCell === cellId;

                    // Conditional highlights: highlight profits in green
                    const isProfitRow = row === 5;
                    const valNum = parseFloat(evalVal);
                    const isPositiveProfit = isProfitRow && !isNaN(valNum) && valNum > 0;
                    
                    return (
                      <td 
                        key={cellId}
                        onClick={() => selectCell(cellId)}
                        onDoubleClick={() => startEditCell(cellId)}
                        className={`border border-white/5 h-7 px-2 font-mono relative overflow-hidden truncate transition-all text-left ${
                          isSelected ? 'bg-indigo-600/20 outline outline-2 outline-indigo-500/80 z-10' : ''
                        } ${
                          isPositiveProfit ? 'bg-emerald-500/10 text-emerald-400 font-semibold' : ''
                        } ${
                          isFormula && !isSelected ? 'text-indigo-300' : 'text-slate-200'
                        }`}
                        title={`${cellId}: ${rawVal}`}
                      >
                        {isEditing ? (
                          <input 
                            autoFocus
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onBlur={handleCellBlur}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleCellBlur(); }}
                            className="absolute inset-0 w-full h-full bg-slate-900 border-none outline-none text-white px-2 font-mono text-xs"
                          />
                        ) : (
                          evalVal
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Embedded SVG chart sidebar */}
        {showChart && (
          <div className="w-80 bg-[#0d0e15] border-l border-white/5 p-6 flex flex-col overflow-y-auto">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Dynamic Target Chart
            </h3>
            <p className="text-[10px] text-slate-500 mb-6">Visual representation of January - March revenues versus operating costs.</p>

            {/* Custom SVG Bar Chart */}
            <div className="h-48 border-b border-l border-white/10 flex items-end justify-around pb-1 px-4 relative">
              {chartData.map((d, idx) => {
                const revHeight = (d.revenue / maxVal) * 100;
                const costHeight = (d.cost / maxVal) * 100;
                
                return (
                  <div key={idx} className="flex gap-2.5 items-end h-full">
                    {/* Revenue bar */}
                    <div className="group relative flex flex-col items-center">
                      <div className="absolute -top-7 scale-0 group-hover:scale-100 bg-[#161a2d] text-white text-[9px] border border-white/10 rounded px-1 py-0.5 pointer-events-none transition-all font-sans">
                        ${d.revenue}
                      </div>
                      <div 
                        className="w-4 rounded-t bg-gradient-to-t from-indigo-600 to-indigo-400 transition-all duration-300"
                        style={{ height: `${Math.max(10, revHeight)}px` }}
                      />
                    </div>

                    {/* Cost bar */}
                    <div className="group relative flex flex-col items-center">
                      <div className="absolute -top-7 scale-0 group-hover:scale-100 bg-[#161a2d] text-white text-[9px] border border-white/10 rounded px-1 py-0.5 pointer-events-none transition-all font-sans">
                        ${d.cost}
                      </div>
                      <div 
                        className="w-4 rounded-t bg-gradient-to-t from-pink-500 to-pink-400 transition-all duration-300"
                        style={{ height: `${Math.max(10, costHeight)}px` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="flex justify-around text-[10px] text-slate-400 mt-2 font-mono">
              {chartData.map((d) => <span key={d.label}>{d.label}</span>)}
            </div>

            <div className="flex items-center gap-4 mt-6 text-[10px] text-slate-500 font-sans">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-indigo-500 rounded-sm"></span>
                <span>Revenue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-pink-500 rounded-sm"></span>
                <span>Costs</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs bar */}
      <div className="flex items-center justify-between p-2 bg-[#0a0b10] border-t border-white/5 text-xs text-slate-400 select-none">
        <div className="flex items-center gap-1 overflow-x-auto">
          {sheets.map((s, idx) => (
            <div 
              key={s.name}
              onClick={() => { setActiveSheetIdx(idx); setSelectedCell(null); setEditingCell(null); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg border-t-2 font-semibold cursor-pointer transition-all ${
                activeSheetIdx === idx 
                  ? 'border-indigo-500 bg-[#0c0d14] text-white' 
                  : 'border-transparent hover:bg-white/5 hover:text-white'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              {s.name}
              {sheets.length > 1 && (
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteTab(idx); }}
                  className="p-0.5 rounded-full text-slate-500 hover:text-red-400 hover:bg-white/10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          <button 
            onClick={addTab}
            className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white"
            title="Add new sheet"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="text-[10px] text-slate-500 font-mono pr-2">
          {file.name}
        </div>
      </div>

    </div>
  );
};

export default ExcelEditor;
