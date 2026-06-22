export type ToolCall = {
  id: string;
  name: string;
  status: 'Pending' | 'Awaiting Approval' | 'Responded' | 'Running' | 'Completed' | 'Error' | 'Denied';
};

export type Message = {
  role: 'user' | 'assistant';
  content: string;
  thought?: string;
  chainOfThought?: { rawContent?: string, steps?: any[] };
  tools?: ToolCall[];
  sources?: { name: string, url: string }[];
  approvalRequest?: string;
  fileTree?: any[];
  commit?: any;
  envVars?: any[];
  isCheckpoint?: boolean;
  terminal?: { title?: string, lines: any[] };
  testResults?: { summary: any, suites: any[] };
  webPreview?: { url: string, htmlContent?: string };
  webSearchSources?: any[];
  files?: { name: string, url: string, type: string }[];
};

export type APIModel = {
  id: string;
  name: string;
  desc: string;
  icon: string;
};
