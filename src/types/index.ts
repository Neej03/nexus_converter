export type EditorType = 'pdf' | 'word' | 'excel' | 'ppt' | 'image' | 'video' | 'audio' | 'code' | 'archive' | 'none';

export type DashboardTab = 
  | 'dashboard' 
  | 'convert' 
  | 'editor' 
  | 'compress' 
  | 'merge_split' 
  | 'ocr' 
  | 'ai_chat' 
  | 'batch' 
  | 'automation' 
  | 'templates' 
  | 'cloud' 
  | 'analytics' 
  | 'api' 
  | 'settings' 
  | 'admin';

export interface NexusFile {
  id: string;
  name: string;
  size: number;
  type: string; // MIME type
  extension: string;
  dataUrl?: string; // For previews, edit targets
  rawFile?: File;
  content?: string; // Text content (for code, txt, markdown)
  sheets?: Array<{ name: string; data: any[][] }>; // For spreadsheets
  slides?: Array<{ id: string; background: string; elements: Array<any> }>; // For presentations
  pagesCount?: number;
  createdAt: Date;
}

export interface ConversionRecord {
  id: string;
  originalName: string;
  originalFormat: string;
  targetFormat: string;
  size: number;
  timestamp: Date;
  status: 'pending' | 'converting' | 'completed' | 'failed';
  downloadUrl?: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  scope: 'all' | 'read_only' | 'convert_only';
  createdAt: Date;
  lastUsed?: Date;
}

export interface NotificationItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: string;
  config: Record<string, any>;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  active: boolean;
  steps: WorkflowStep[];
  createdAt: Date;
}

