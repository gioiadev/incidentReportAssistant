import axios from 'axios';
import { ChatResponse, ReportChatResponse, ReportSubmission } from '../types';

const API_BASE_URL = 'http://localhost:8765';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const chatService = {
  async sendMessage(message: string): Promise<ChatResponse> {
    const response = await api.post('/chat', { message });
    return response.data;
  },

  async sendReportMessage(message: string, history: string[]): Promise<ReportChatResponse> {
    const response = await api.post('/report-chat', { message, history });
    return response.data;
  },

  async submitReport(report: ReportSubmission): Promise<any> {
    const response = await api.post('/submit-report', report);
    return response.data;
  },
}; 