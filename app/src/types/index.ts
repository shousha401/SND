export interface User {
  id: string;
  name: string;
  role: 'admin' | 'senior_lawyer' | 'lawyer' | 'assistant' | 'viewer';
  email: string;
  avatar: string;
}

export type PracticeArea = 
  | 'Civil' | 'Criminal' | 'Family' | 'Rentals' | 'Labor' 
  | 'Commercial' | 'Administrative' | 'Agricultural Reform' 
  | 'Property/Real Estate' | 'Other';

export type CaseStatus = 'Open' | 'Closed' | 'On Hold';
export type CaseStage = 'Filing' | 'Discovery' | 'Pre-Trial' | 'Trial' | 'Appeal' | 'Enforcement' | 'Closed';
export type ConfidentialityLevel = 'Public Internal' | 'Private Case' | 'Restricted' | 'Do Not Index';
export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface Case {
  id: string;
  title: string;
  client: string;
  opponent: string;
  caseNumber: string;
  year: number;
  court: string;
  city: string;
  practiceArea: PracticeArea;
  status: CaseStatus;
  stage: CaseStage;
  assignedLawyer: string;
  nextHearingDate: string | null;
  lastUpdated: string;
  facts: string;
  legalIssue: string;
  currentStatus: string;
  internalNotes: string;
  confidentiality: ConfidentialityLevel;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 
  | 'Lawsuit Petition' | 'Defense Memo' | 'First Instance Judgment' 
  | 'Appeal Judgment' | 'Cassation Judgment' | 'Contract' 
  | 'Power of Attorney' | 'Notice' | 'Report' | 'Expert Report' 
  | 'Client Documents' | 'Other';

export type OCRStatus = 'Pending' | 'In Progress' | 'Completed';

export interface CaseDocument {
  id: string;
  caseId: string;
  filename: string;
  type: DocumentType;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  ocrStatus: OCRStatus;
  aiSummary: string | null;
  linkedIssues: string[];
  path: string;
}

export interface CaseNote {
  id: string;
  caseId: string;
  title: string;
  practiceArea: PracticeArea;
  situation: string;
  legalIssue: string;
  usualOutcome: string;
  bestArgument: string;
  weakArgument: string;
  commonMistake: string;
  relatedArticle: string;
  relatedCase: string | null;
  confidence: ConfidenceLevel;
  writtenBy: string;
  reviewedBySenior: boolean;
  approvedForAI: boolean;
  createdAt: string;
}

export type TranscriptionStatus = 'Pending' | 'Transcribed' | 'Reviewed';

export interface AudioNote {
  id: string;
  caseId: string;
  title: string;
  duration: string;
  recordedBy: string;
  recordedAt: string;
  transcriptStatus: TranscriptionStatus;
  transcript: string | null;
  summary: string | null;
  approvedForAI: boolean;
  filename: string;
  path: string;
}

export type VerdictResult = 'Win' | 'Lose' | 'Partial';

export interface Verdict {
  id: string;
  caseId: string;
  court: string;
  verdictDate: string;
  judgmentText: string;
  result: VerdictResult;
  reasons: string;
  acceptedArguments: string[];
  rejectedArguments: string[];
  lessonLearned: string;
  linkedDocuments: string[];
  linkedArticles: string[];
  lawyerEvaluation: string;
  approvedForAI: boolean;
  createdAt: string;
}

export interface SNDQuestion {
  id: string;
  caseId: string;
  question: string;
  useCaseFacts: boolean;
  useOfficialLaw: boolean;
  useResearchIndex: boolean;
  useFirmMemory: boolean;
  answer: string;
  sources: string[];
  confidence: ConfidenceLevel;
  missingSource: string | null;
  legalIssue: string;
  recommendedAction: string;
  timestamp: string;
}

export type MemorySourceType = 'Case Summary' | 'Lawyer Note' | 'Verdict Lesson' | 'Audio Transcript' | 'SND Answer';
export type MemoryStatus = 'Pending' | 'Approved' | 'Rejected';

export interface MemoryItem {
  id: string;
  sourceType: MemorySourceType;
  caseId: string;
  caseTitle: string;
  previewText: string;
  suggestedPracticeArea: PracticeArea;
  suggestedIssue: string;
  confidence: number;
  status: MemoryStatus;
  approvedAt: string | null;
  approvedBy: string | null;
  anonymized: boolean;
}

export type AuditActionType = 
  | 'Case Created' | 'Case Edited' | 'Document Uploaded' | 'Document Deleted'
  | 'Note Added' | 'Note Edited' | 'Audio Recorded' | 'Transcript Edited'
  | 'Verdict Added' | 'SND Question Asked' | 'SND Answer Generated'
  | 'Memory Approved' | 'Memory Rejected' | 'Settings Changed' | 'User Login';

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: AuditActionType;
  entityType: string;
  entityId: string;
  caseId: string | null;
  description: string;
  rawInput?: Record<string, unknown>;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  language: 'en' | 'ar';
  accentColor: 'coral' | 'gold' | 'both';
  paths: {
    caseDesk: string;
    uploads: string;
    audio: string;
    exports: string;
    indexes: string;
    backups: string;
  };
  ai: {
    localLLMUrl: string;
    deepseekApiKey: string;
    model: string;
  };
}

export type TimelineEventType = 
  | 'Case Created' | 'Document Uploaded' | 'Note Added' 
  | 'Audio Recorded' | 'Verdict Added' | 'Status Changed' 
  | 'SND Question Asked' | 'Case Edited';

export interface TimelineEvent {
  id: string;
  caseId: string;
  type: TimelineEventType;
  description: string;
  timestamp: string;
  user: string;
}
