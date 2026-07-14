import React, { createContext, useContext, useState, useEffect } from 'react';
import type { NexusFile, ConversionRecord, EditorType, DashboardTab, ApiKey, NotificationItem, AutomationWorkflow } from '../types';

interface AppContextProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  files: NexusFile[];
  activeFileId: string | null;
  activeFile: NexusFile | null;
  setActiveFileId: (id: string | null) => void;
  addFile: (file: NexusFile) => void;
  removeFile: (id: string) => void;
  updateFile: (id: string, updates: Partial<NexusFile>) => void;
  conversions: ConversionRecord[];
  addConversion: (record: ConversionRecord) => void;
  updateConversion: (id: string, updates: Partial<ConversionRecord>) => void;
  getEditorType: (file: NexusFile | null) => EditorType;
  
  // Dashboard & SaaS views state
  dashboardTab: DashboardTab;
  setDashboardTab: (tab: DashboardTab) => void;
  
  apiKeys: ApiKey[];
  addApiKey: (name: string, scope: ApiKey['scope']) => void;
  removeApiKey: (id: string) => void;
  
  workflows: AutomationWorkflow[];
  addWorkflow: (w: AutomationWorkflow) => void;
  toggleWorkflow: (id: string) => void;
  removeWorkflow: (id: string) => void;
  
  notifications: NotificationItem[];
  addNotification: (type: NotificationItem['type'], title: string, message: string) => void;
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;
  
  cloudConnected: Record<string, boolean>;
  toggleCloudConnected: (provider: string) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [files, setFiles] = useState<NexusFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [conversions, setConversions] = useState<ConversionRecord[]>([]);
  
  // New States
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('dashboard');
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    { id: 'k1', name: 'Production Cloud API', key: 'nx_live_51Pz8...2b9a', scope: 'all', createdAt: new Date(Date.now() - 86400000 * 12), lastUsed: new Date(Date.now() - 3600000 * 2) },
    { id: 'k2', name: 'Staging OCR Token', key: 'nx_test_90a1...49cf', scope: 'convert_only', createdAt: new Date(Date.now() - 86400000 * 3), lastUsed: new Date(Date.now() - 600000) }
  ]);
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([
    {
      id: 'w1',
      name: 'Auto PDF Compressor & Backup',
      active: true,
      createdAt: new Date(Date.now() - 86400000 * 5),
      steps: [
        { id: 's1', name: 'Trigger: File Uploaded', type: 'trigger', config: { format: 'docx, doc, pdf' } },
        { id: 's2', name: 'Action: Compress PDF', type: 'action', config: { level: 'balanced' } },
        { id: 's3', name: 'Action: Upload Google Drive', type: 'action', config: { folder: 'Nexus_Backups' } },
        { id: 's4', name: 'Action: Notify Slack', type: 'action', config: { channel: '#operations' } }
      ]
    },
    {
      id: 'w2',
      name: 'Image WebP Optimizer',
      active: false,
      createdAt: new Date(Date.now() - 86400000 * 1),
      steps: [
        { id: 's1', name: 'Trigger: File Uploaded', type: 'trigger', config: { format: 'png, jpg, jpeg' } },
        { id: 's2', name: 'Action: Convert WebP', type: 'action', config: { quality: '85%' } },
        { id: 's3', name: 'Action: Upload AWS S3', type: 'action', config: { bucket: 'nexus-media-cdn' } }
      ]
    }
  ]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'n1', type: 'info', title: 'Welcome to NexusConvert', message: 'You have 100 free AI assistant credits remaining this month.', timestamp: new Date(), read: false },
    { id: 'n2', type: 'success', title: 'API Integration Live', message: 'Successfully generated new OAuth credentials.', timestamp: new Date(Date.now() - 3600000), read: true }
  ]);
  const [cloudConnected, setCloudConnected] = useState<Record<string, boolean>>({
    gdrive: true,
    dropbox: false,
    onedrive: false,
    box: false,
    s3: true
  });

  useEffect(() => {
    // Apply theme to document
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const addFile = (file: NexusFile) => {
    setFiles((prev) => [...prev, file]);
    setActiveFileId(file.id);
    setDashboardTab('editor'); // Redirect to editor tab when a file is uploaded
    addNotification('info', 'File Imported', `Successfully loaded "${file.name}" to workspace.`);
  };

  const removeFile = (id: string) => {
    const file = files.find((f) => f.id === id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (activeFileId === id) {
      setActiveFileId(null);
    }
    if (file) {
      addNotification('warning', 'File Removed', `Removed "${file.name}" from active list.`);
    }
  };

  const updateFile = (id: string, updates: Partial<NexusFile>) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  };

  const addConversion = (record: ConversionRecord) => {
    setConversions((prev) => [record, ...prev]);
    addNotification('success', 'Conversion Complete', `Converted "${record.originalName}" to ${record.targetFormat}.`);
  };

  const updateConversion = (id: string, updates: Partial<ConversionRecord>) => {
    setConversions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  // API Key operations
  const addApiKey = (name: string, scope: ApiKey['scope']) => {
    const newKey: ApiKey = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      key: `nx_${scope === 'all' ? 'live' : 'test'}_${Math.random().toString(36).substring(2, 6)}...${Math.random().toString(36).substring(2, 6)}`,
      scope,
      createdAt: new Date()
    };
    setApiKeys((prev) => [...prev, newKey]);
    addNotification('success', 'API Key Generated', `Created API key: "${name}".`);
  };

  const removeApiKey = (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
    addNotification('warning', 'API Key Deleted', 'Revoked API credentials.');
  };

  // Workflow operations
  const addWorkflow = (w: AutomationWorkflow) => {
    setWorkflows((prev) => [w, ...prev]);
    addNotification('success', 'Automation Created', `Workflow "${w.name}" is now configured.`);
  };

  const toggleWorkflow = (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, active: !w.active } : w))
    );
    const w = workflows.find((wk) => wk.id === id);
    if (w) {
      addNotification('info', 'Workflow Toggled', `Workflow "${w.name}" is now ${!w.active ? 'active' : 'disabled'}.`);
    }
  };

  const removeWorkflow = (id: string) => {
    setWorkflows((prev) => prev.filter((w) => w.id !== id));
    addNotification('warning', 'Workflow Deleted', 'Removed workflow configuration.');
  };

  // Notifications operations
  const addNotification = (type: NotificationItem['type'], title: string, message: string) => {
    const newItem: NotificationItem = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      title,
      message,
      timestamp: new Date(),
      read: false
    };
    setNotifications((prev) => [newItem, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Cloud Connect operations
  const toggleCloudConnected = (provider: string) => {
    setCloudConnected((prev) => {
      const updated = { ...prev, [provider]: !prev[provider] };
      const isConn = updated[provider];
      addNotification(
        isConn ? 'success' : 'warning',
        isConn ? 'Cloud Storage Linked' : 'Cloud Storage Disconnected',
        `${provider.toUpperCase()} account integration ${isConn ? 'connected successfully' : 'removed'}.`
      );
      return updated;
    });
  };

  const activeFile = files.find((f) => f.id === activeFileId) || null;

  const getEditorType = (file: NexusFile | null): EditorType => {
    if (!file) return 'none';
    const ext = file.extension.toLowerCase();
    
    if (ext === 'pdf') return 'pdf';
    
    if (['docx', 'doc', 'odt', 'rtf', 'txt'].includes(ext)) {
      return 'word';
    }
    
    if (['xlsx', 'xls', 'csv', 'ods'].includes(ext)) {
      return 'excel';
    }
    
    if (['pptx', 'ppt'].includes(ext)) {
      return 'ppt';
    }
    
    if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif', 'bmp', 'tiff', 'heic'].includes(ext)) {
      return 'image';
    }
    
    if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
      return 'video';
    }
    
    if (['mp3', 'wav', 'aac', 'flac', 'ogg'].includes(ext)) {
      return 'audio';
    }
    
    if (['html', 'css', 'js', 'jsx', 'ts', 'tsx', 'json', 'xml', 'yaml', 'yml', 'md', 'sql', 'py', 'java', 'cpp', 'c', 'cs', 'go', 'sh'].includes(ext)) {
      return 'code';
    }
    
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
      return 'archive';
    }
    
    return 'none';
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        files,
        activeFileId,
        activeFile,
        setActiveFileId,
        addFile,
        removeFile,
        updateFile,
        conversions,
        addConversion,
        updateConversion,
        getEditorType,
        dashboardTab,
        setDashboardTab,
        apiKeys,
        addApiKey,
        removeApiKey,
        workflows,
        addWorkflow,
        toggleWorkflow,
        removeWorkflow,
        notifications,
        addNotification,
        markNotificationAsRead,
        clearNotifications,
        cloudConnected,
        toggleCloudConnected
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

