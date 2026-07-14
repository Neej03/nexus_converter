import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Play, Plus, Trash2, CheckCircle2, RefreshCw, FileText, 
  Mail, Cloud, MessageSquare, ArrowRight, Zap, Settings, HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const AutomationBuilder: React.FC = () => {
  const { workflows, addWorkflow, toggleWorkflow, removeWorkflow } = useApp();
  const [activeWorkflowId, setActiveWorkflowId] = useState<string | null>(workflows[0]?.id || null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState<number>(-1);
  const [newWorkflowName, setNewWorkflowName] = useState('');

  const currentWorkflow = workflows.find((w) => w.id === activeWorkflowId);

  const handleCreateWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkflowName.trim()) return;

    const newW = {
      id: Math.random().toString(36).substring(2, 9),
      name: newWorkflowName,
      active: true,
      createdAt: new Date(),
      steps: [
        { id: 's1', name: 'Trigger: File Uploaded', type: 'trigger', config: { format: '*' } },
        { id: 's2', name: 'Action: Convert PDF', type: 'action', config: { format: 'pdf' } },
        { id: 's3', name: 'Action: Send Email Notification', type: 'action', config: { email: 'admin@nexus.ai' } }
      ]
    };
    addWorkflow(newW);
    setActiveWorkflowId(newW.id);
    setNewWorkflowName('');
  };

  const handleAddStep = () => {
    if (!currentWorkflow) return;
    const newStep = {
      id: Math.random().toString(36).substring(2, 9),
      name: 'Action: Compress File',
      type: 'action',
      config: { level: 'balanced' }
    };
    
    // Custom edit inside workflow state via app context triggers
    currentWorkflow.steps.push(newStep);
    // Simple state refresh
    setActiveWorkflowId(null);
    setTimeout(() => setActiveWorkflowId(currentWorkflow.id), 10);
  };

  const handleSimulation = () => {
    if (!currentWorkflow || isSimulating) return;
    setIsSimulating(true);
    setSimulationStep(0);

    const interval = setInterval(() => {
      setSimulationStep((prev) => {
        if (prev >= currentWorkflow.steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setIsSimulating(false);
            setSimulationStep(-1);
            confetti({
              particleCount: 50,
              spread: 40,
              colors: ['#6366f1', '#a855f7']
            });
          }, 800);
          return prev + 1;
        }
        return prev + 1;
      });
    }, 1200);
  };

  const getStepIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('trigger')) return <Zap className="w-4 h-4 text-yellow-400" />;
    if (n.includes('convert')) return <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin-slow" />;
    if (n.includes('compress')) return <FileText className="w-4 h-4 text-pink-400" />;
    if (n.includes('email')) return <Mail className="w-4 h-4 text-sky-400" />;
    if (n.includes('cloud') || n.includes('drive') || n.includes('s3')) return <Cloud className="w-4 h-4 text-emerald-400" />;
    if (n.includes('slack') || n.includes('notify')) return <MessageSquare className="w-4 h-4 text-purple-400" />;
    return <Settings className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-6 p-6 overflow-y-auto select-none">
      
      {/* LEFT SIDEBAR: Saved Workflows list */}
      <div className="w-full md:w-80 flex flex-col gap-4">
        <div className="glass-panel rounded-2xl p-5 border border-white/5">
          <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            Active Automations
          </h3>

          <form onSubmit={handleCreateWorkflow} className="flex gap-2 mb-4">
            <input 
              type="text"
              value={newWorkflowName}
              onChange={(e) => setNewWorkflowName(e.target.value)}
              placeholder="New Workflow Name..."
              className="flex-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-indigo-500 font-sans"
            />
            <button 
              type="submit"
              className="p-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-2">
            {workflows.map((w) => (
              <div 
                key={w.id}
                onClick={() => setActiveWorkflowId(w.id)}
                className={`flex flex-col gap-2 p-3.5 rounded-xl border transition-all cursor-pointer ${
                  activeWorkflowId === w.id 
                    ? 'bg-indigo-600/10 border-indigo-500/40 text-white' 
                    : 'bg-white/[0.01] border-white/5 text-slate-400 hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold truncate max-w-[150px]">{w.name}</span>
                  <div className="flex items-center gap-1.5">
                    {/* Toggle Switch */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleWorkflow(w.id); }}
                      className={`w-7 h-4 rounded-full transition-all relative ${
                        w.active ? 'bg-indigo-600' : 'bg-slate-800'
                      }`}
                    >
                      <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-all ${
                        w.active ? 'right-0.5' : 'left-0.5'
                      }`} />
                    </button>
                    
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeWorkflow(w.id); if (activeWorkflowId === w.id) setActiveWorkflowId(null); }}
                      className="p-1 hover:bg-red-500/10 hover:text-red-400 rounded text-slate-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                  <span>{w.steps.length} Nodes</span>
                  <span>{new Date(w.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Workflow Info Help Card */}
        <div className="bg-gradient-to-br from-yellow-500/5 to-indigo-500/5 border border-white/5 p-4 rounded-2xl text-left">
          <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1 mb-1">
            <HelpCircle className="w-4 h-4 text-indigo-400" />
            How Automations Work
          </h4>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            Nexus Workflow Builder allows you to automate repetitive file management operations. When files match your trigger format, the pipeline executes the actions sequentially.
          </p>
        </div>
      </div>

      {/* RIGHT AREA: Flow Canvas builder */}
      <div className="flex-1 flex flex-col glass-panel border border-white/5 rounded-2xl overflow-hidden min-h-[500px]">
        {currentWorkflow ? (
          <div className="flex-1 flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b border-white/5 bg-[#0a0c14]/40 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white mb-0.5">{currentWorkflow.name}</h2>
                <p className="text-[10px] text-slate-500 font-mono">Pipeline ID: {currentWorkflow.id}</p>
              </div>
              <button 
                onClick={handleSimulation}
                disabled={isSimulating || !currentWorkflow.active}
                className={`flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition-all ${
                  isSimulating 
                    ? 'bg-slate-800 text-slate-500 shadow-none cursor-not-allowed'
                    : !currentWorkflow.active 
                      ? 'bg-slate-900 border border-white/5 text-slate-600 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:-translate-y-0.5 hover:shadow-emerald-600/15'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                {isSimulating ? 'Simulating Run...' : 'Dry Run Pipeline'}
              </button>
            </div>

            {/* Visual Node Flow Canvas */}
            <div className="flex-1 p-8 bg-[#06070a] flex flex-col items-center justify-center gap-6 relative overflow-y-auto">
              
              {/* Loop and draw steps */}
              {currentWorkflow.steps.map((step, idx) => {
                const isActiveStep = simulationStep === idx;
                const isCompletedStep = simulationStep > idx;
                
                return (
                  <React.Fragment key={step.id}>
                    {/* Visual connection indicator */}
                    {idx > 0 && (
                      <div className="flex flex-col items-center justify-center -my-2.5">
                        <ArrowRight className="w-4 h-4 text-slate-700 rotate-90" />
                        <div className={`w-0.5 h-6 rounded ${
                          isSimulating && simulationStep >= idx
                            ? 'bg-indigo-500 shadow-glow animate-pulse'
                            : 'bg-slate-800'
                        }`} />
                      </div>
                    )}

                    {/* Step Card block */}
                    <div 
                      className={`relative w-80 p-4 border rounded-xl flex items-center justify-between transition-all select-none duration-300 ${
                        isActiveStep 
                          ? 'bg-indigo-600/10 border-indigo-500 glow-indigo scale-105 z-10'
                          : isCompletedStep
                            ? 'bg-emerald-950/10 border-emerald-500/40 text-slate-300'
                            : 'bg-[#0f111a] border-white/5 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-lg border ${
                          isActiveStep 
                            ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                            : isCompletedStep
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              : 'bg-white/5 border-white/5 text-slate-500'
                        }`}>
                          {getStepIcon(step.name)}
                        </div>
                        <div className="text-left">
                          <h4 className={`text-xs font-bold ${
                            isActiveStep ? 'text-white' : isCompletedStep ? 'text-slate-300' : 'text-slate-400'
                          }`}>{step.name}</h4>
                          <span className="text-[9px] text-slate-600 font-mono">
                            {Object.entries(step.config).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                          </span>
                        </div>
                      </div>

                      {/* Success completion check */}
                      {isCompletedStep && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 animate-bounce" />
                      )}
                      {isActiveStep && (
                        <div className="w-4 h-4 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}

              {/* Add Action button */}
              <button 
                onClick={handleAddStep}
                className="w-48 py-2.5 mt-4 border border-dashed border-white/10 hover:border-white/20 rounded-xl flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-all bg-white/[0.01] hover:bg-white/[0.02]"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Action Node
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
            <Zap className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
            <p className="text-sm font-semibold">Select an automation workflow from the side menu</p>
            <p className="text-xs text-slate-600 mt-1">Or create a new pipeline at the top left input.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default AutomationBuilder;
