/**
 * SND CaseDesk - API Client
 * Communicates with FastAPI backend running on localhost:8000
 */

const API_BASE = "http://localhost:8000/api";

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const url = `${API_BASE}${path}`;
  const init: RequestInit = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) init.body = JSON.stringify(body);

  const response = await fetch(url, init);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error ${response.status}: ${error}`);
  }
  return response.json() as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

// Upload file (multipart/form-data)
export async function uploadFile(path: string, file: File, extraFields?: Record<string, string>): Promise<unknown> {
  const formData = new FormData();
  formData.append("file", file);
  if (extraFields) {
    Object.entries(extraFields).forEach(([k, v]) => formData.append(k, v));
  }
  const response = await fetch(`${API_BASE}${path}`, { method: "POST", body: formData });
  if (!response.ok) throw new Error(`Upload failed: ${response.statusText}`);
  return response.json();
}

// Upload audio blob
export async function uploadAudio(caseId: number, title: string, duration: string, blob: Blob, recordedBy?: string): Promise<unknown> {
  const formData = new FormData();
  formData.append("file", blob, `${caseId}_recording.webm`);
  formData.append("title", title);
  if (duration) formData.append("duration", duration);
  if (recordedBy) formData.append("recorded_by", recordedBy);
  const response = await fetch(`${API_BASE}/cases/${caseId}/audio`, { method: "POST", body: formData });
  if (!response.ok) throw new Error(`Audio upload failed: ${response.statusText}`);
  return response.json();
}

// Stats
export const getStats = () => api.get<{
  total_cases: number;
  open_cases: number;
  closed_cases: number;
  documents: number;
  audio_notes: number;
  pending_memory: number;
  total_logs: number;
  recent_logs: Array<{
    timestamp: string;
    action_type: string;
    entity_type: string;
    description: string;
    user_name: string;
  }>;
}>("/stats");

// Cases
export const getCases = (params?: { status?: string; practice_area?: string; search?: string }) => {
  const qs = new URLSearchParams();
  if (params?.status) qs.append("status", params.status);
  if (params?.practice_area) qs.append("practice_area", params.practice_area);
  if (params?.search) qs.append("search", params.search);
  return api.get<Array<Record<string, unknown>>>(`/cases?${qs.toString()}`);
};
export const getCase = (id: number) => api.get<Record<string, unknown>>(`/cases/${id}`);
export const createCase = (data: Record<string, unknown>) => api.post<Record<string, unknown>>("/cases", data);
export const updateCase = (id: number, data: Record<string, unknown>) => api.put<Record<string, unknown>>(`/cases/${id}`, data);
export const deleteCase = (id: number) => api.delete<{ message: string }>(`/cases/${id}`);

// Documents
export const getCaseDocuments = (caseId: number) => api.get<Array<Record<string, unknown>>>(`/cases/${caseId}/documents`);
export const getDocument = (id: number) => api.get<Record<string, unknown>>(`/documents/${id}`);
export const deleteDocument = (id: number) => api.delete<{ message: string }>(`/documents/${id}`);
export const getDocumentDownloadUrl = (id: number) => `${API_BASE}/documents/${id}/download`;

// Notes
export const getCaseNotes = (caseId: number) => api.get<Array<Record<string, unknown>>>(`/cases/${caseId}/notes`);
export const createNote = (caseId: number, data: Record<string, unknown>) => api.post<Record<string, unknown>>(`/cases/${caseId}/notes`, data);
export const updateNote = (noteId: number, data: Record<string, unknown>) => api.put<Record<string, unknown>>(`/notes/${noteId}`, data);
export const deleteNote = (noteId: number) => api.delete<{ message: string }>(`/notes/${noteId}`);

// Audio
export const getCaseAudio = (caseId: number) => api.get<Array<Record<string, unknown>>>(`/cases/${caseId}/audio`);
export const updateAudio = (audioId: number, data: Record<string, unknown>) => api.put<Record<string, unknown>>(`/audio/${audioId}`, data);
export const deleteAudio = (audioId: number) => api.delete<{ message: string }>(`/audio/${audioId}`);
export const getAudioDownloadUrl = (audioId: number) => `${API_BASE}/audio/${audioId}/download`;

// Verdicts
export const getCaseVerdicts = (caseId: number) => api.get<Array<Record<string, unknown>>>(`/cases/${caseId}/verdicts`);
export const createVerdict = (caseId: number, data: Record<string, unknown>) => api.post<Record<string, unknown>>(`/cases/${caseId}/verdicts`, data);
export const updateVerdict = (verdictId: number, data: Record<string, unknown>) => api.put<Record<string, unknown>>(`/verdicts/${verdictId}`, data);

// Ask SND
export const getCaseQuestions = (caseId: number) => api.get<Array<Record<string, unknown>>>(`/cases/${caseId}/questions`);
export const askSND = (caseId: number, data: Record<string, unknown>) => api.post<{
  question: Record<string, unknown>;
  answer: Record<string, unknown>;
}>(`/cases/${caseId}/ask`, data);
export const getAllQuestions = () => api.get<Array<Record<string, unknown>>>(`/questions`);

// Memory
export const getMemoryItems = (status?: string) => {
  const qs = status ? `?status=${status}` : "";
  return api.get<Array<Record<string, unknown>>>(`/memory/pending${qs}`);
};
export const approveMemory = (memoryId: number, data?: Record<string, unknown>) =>
  api.post<Record<string, unknown>>(`/memory/${memoryId}/approve`, data || {});
export const rejectMemory = (memoryId: number, data?: Record<string, unknown>) =>
  api.post<Record<string, unknown>>(`/memory/${memoryId}/reject`, data || {});

// Audit
export const getAuditLogs = (params?: { action_type?: string; entity_type?: string; case_id?: number }) => {
  const qs = new URLSearchParams();
  if (params?.action_type) qs.append("action_type", params.action_type);
  if (params?.entity_type) qs.append("entity_type", params.entity_type);
  if (params?.case_id) qs.append("case_id", String(params.case_id));
  return api.get<Array<Record<string, unknown>>>(`/audit?${qs.toString()}`);
};

// Settings
export const getSettings = () => api.get<Record<string, unknown>>("/settings");
export const updateSetting = (key: string, value: string) => api.put("/settings", { key, value });
export const updateSettingsBatch = (data: Record<string, unknown>) => api.put("/settings/batch", data);

// Timeline
export const getCaseTimeline = async (caseId: number) => {
  const events = await api.get<Array<Record<string, unknown>>>(`/audit?case_id=${caseId}`);
  return events.map(e => ({
    id: e.id,
    case_id: caseId,
    type: e.action_type,
    description: e.description,
    timestamp: e.timestamp,
    user: e.user_name,
  }));
};
