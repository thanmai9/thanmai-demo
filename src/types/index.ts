export interface PDFDocument {
  id: string;
  name: string;
  file: File;
  url: string;
  uploadedAt: Date;
  size: number;
  outline?: OutlineItem[];
  recommendations?: RelatedSection[];
  insights?: Insight[];
  processingStatus: 'uploading' | 'processing' | 'completed' | 'error';
}

export interface OutlineItem {
  id: string;
  title: string;
  level: number; // H1=1, H2=2, H3=3
  pageNumber: number;
  children?: OutlineItem[];
}

export interface RelatedSection {
  id: string;
  title: string;
  pageNumber: number;
  snippet: string;
  relevanceScore: number; // 0-1, >0.8 required
  sourceDocument: string;
  content: string;
  highlighted: boolean;
}

export interface Insight {
  id: string;
  type: 'key-insight' | 'did-you-know' | 'contradiction' | 'inspiration';
  title: string;
  content: string;
  sourceSection: string;
  relatedSections: string[];
  confidence: number;
}

export interface PersonaFilter {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface PodcastSegment {
  id: string;
  title: string;
  content: string;
  audioUrl?: string;
  duration: number;
  type: 'current-section' | 'related-content' | 'insights';
}

export interface SearchResult {
  id: string;
  text: string;
  pageNumber: number;
  documentId: string;
  highlighted: boolean;
}

export interface AppState {
  documents: PDFDocument[];
  currentDocument: PDFDocument | null;
  currentPage: number;
  selectedSection: RelatedSection | null;
  searchQuery: string;
  searchResults: SearchResult[];
  personas: PersonaFilter[];
  isInsightsPanelOpen: boolean;
  isPodcastMode: boolean;
  currentPodcast: PodcastSegment[];
  loading: boolean;
  error: string | null;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface ProcessPDFRequest {
  file: File;
  personas?: string[];
}

export interface ProcessPDFResponse {
  outline: OutlineItem[];
  recommendations: RelatedSection[];
  insights: Insight[];
}

export interface GenerateInsightsRequest {
  documentId: string;
  sectionId: string;
  context: string;
}

export interface GeneratePodcastRequest {
  currentSection: RelatedSection;
  relatedSections: RelatedSection[];
  insights: Insight[];
}