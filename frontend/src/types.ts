export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export interface ChatResponse {
  reply: string;
  showReportPrompt: boolean;
}

export interface ReportChatResponse {
  reply: string;
  isComplete: boolean;
  reportData: ReportData | null;
}

export interface ReportData {
  incident: string;
  date: string;
  location: string;
  details: string;
}

export interface ReportSubmission {
  incident: string;
  date: string;
  location: string;
  details: string;
}

export interface AIReportData {
  dateOfIncident?: string;
  timeOfIncident?: string;
  locationOfIncident?: string;
  descriptionOfIncident?: string;
  consequencesOfIncident?: string;
  recommendationsForPrevention?: string;
  injuredPerson?: string;
  injuredPersonContact?: string;
  witnesses?: string;
  witnessesContact?: string;
} 