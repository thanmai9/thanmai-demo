import localforage from 'localforage';
import { PDFDocument, ProcessPDFResponse, OutlineItem, RelatedSection, Insight } from '../types';

// Configure localforage for offline storage
localforage.config({
  driver: localforage.INDEXEDDB,
  name: 'PDFReaderApp',
  version: 1.0,
  storeName: 'documents',
});

// Mock processing function - in real implementation, this would call your backend
export const processDocument = async (file: File): Promise<ProcessPDFResponse> => {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Mock outline extraction
  const outline: OutlineItem[] = [
    {
      id: '1',
      title: 'Introduction',
      level: 1,
      pageNumber: 1,
      children: [
        { id: '1.1', title: 'Background', level: 2, pageNumber: 2 },
        { id: '1.2', title: 'Objectives', level: 2, pageNumber: 3 },
      ],
    },
    {
      id: '2',
      title: 'Methodology',
      level: 1,
      pageNumber: 4,
      children: [
        { id: '2.1', title: 'Data Collection', level: 2, pageNumber: 5 },
        { id: '2.2', title: 'Analysis Framework', level: 2, pageNumber: 7 },
      ],
    },
    {
      id: '3',
      title: 'Results',
      level: 1,
      pageNumber: 10,
    },
    {
      id: '4',
      title: 'Discussion',
      level: 1,
      pageNumber: 15,
    },
    {
      id: '5',
      title: 'Conclusion',
      level: 1,
      pageNumber: 20,
    },
  ];

  // Mock related sections with >80% accuracy
  const recommendations: RelatedSection[] = [
    {
      id: 'rel-1',
      title: 'Similar Research Methodology',
      pageNumber: 8,
      snippet: 'This section discusses data collection methods that align with your current reading, providing 85% relevance.',
      relevanceScore: 0.85,
      sourceDocument: file.name,
      content: 'Detailed content about research methodology and data collection techniques...',
      highlighted: false,
    },
    {
      id: 'rel-2',
      title: 'Comparative Analysis Results',
      pageNumber: 12,
      snippet: 'Results section with statistical analysis that connects to your current context with 90% accuracy.',
      relevanceScore: 0.90,
      sourceDocument: file.name,
      content: 'Comprehensive analysis results showing statistical significance...',
      highlighted: false,
    },
    {
      id: 'rel-3',
      title: 'Future Research Directions',
      pageNumber: 18,
      snippet: 'Discussion of future research opportunities highly relevant to current section (82% match).',
      relevanceScore: 0.82,
      sourceDocument: file.name,
      content: 'Exploration of future research directions and potential applications...',
      highlighted: false,
    },
    {
      id: 'rel-4',
      title: 'Implementation Framework',
      pageNumber: 16,
      snippet: 'Practical implementation guidance that strongly relates to your reading context (88% relevance).',
      relevanceScore: 0.88,
      sourceDocument: file.name,
      content: 'Step-by-step implementation framework for practical application...',
      highlighted: false,
    },
  ];

  // Mock insights
  const insights: Insight[] = [
    {
      id: 'insight-1',
      type: 'key-insight',
      title: 'Critical Success Factor',
      content: 'The methodology section reveals that data quality is the most significant predictor of research success.',
      sourceSection: '2.1',
      relatedSections: ['rel-1', 'rel-2'],
      confidence: 0.92,
    },
    {
      id: 'insight-2',
      type: 'did-you-know',
      title: 'Historical Context',
      content: 'Did you know? This research approach was first developed in 1985 and has been refined over 40 years.',
      sourceSection: '1.1',
      relatedSections: ['rel-1'],
      confidence: 0.87,
    },
    {
      id: 'insight-3',
      type: 'contradiction',
      title: 'Methodological Debate',
      content: 'The proposed methodology contradicts the traditional approach mentioned in section 1.2.',
      sourceSection: '2',
      relatedSections: ['rel-1', 'rel-3'],
      confidence: 0.81,
    },
  ];

  return {
    outline,
    recommendations,
    insights,
  };
};

// Storage functions
export const saveDocumentToStorage = async (document: PDFDocument): Promise<void> => {
  try {
    // Don't store the actual file object, just metadata
    const documentToStore = {
      ...document,
      file: undefined, // Remove file object for storage
    };
    await localforage.setItem(document.id, documentToStore);
  } catch (error) {
    console.error('Failed to save document to storage:', error);
    throw error;
  }
};

export const loadDocumentsFromStorage = async (): Promise<PDFDocument[]> => {
  try {
    const documents: PDFDocument[] = [];
    await localforage.iterate((value: PDFDocument) => {
      documents.push(value);
    });
    return documents.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  } catch (error) {
    console.error('Failed to load documents from storage:', error);
    return [];
  }
};

export const removeDocumentFromStorage = async (documentId: string): Promise<void> => {
  try {
    await localforage.removeItem(documentId);
  } catch (error) {
    console.error('Failed to remove document from storage:', error);
    throw error;
  }
};

// Search functionality
export const searchInDocument = (document: PDFDocument, query: string) => {
  if (!query.trim()) return [];

  const results = [];
  const lowerQuery = query.toLowerCase();

  // Search in outline
  if (document.outline) {
    document.outline.forEach(item => {
      if (item.title.toLowerCase().includes(lowerQuery)) {
        results.push({
          id: `outline-${item.id}`,
          text: item.title,
          pageNumber: item.pageNumber,
          documentId: document.id,
          highlighted: true,
        });
      }
    });
  }

  // Search in recommendations
  if (document.recommendations) {
    document.recommendations.forEach(rec => {
      if (rec.title.toLowerCase().includes(lowerQuery) || 
          rec.snippet.toLowerCase().includes(lowerQuery)) {
        results.push({
          id: `rec-${rec.id}`,
          text: rec.snippet,
          pageNumber: rec.pageNumber,
          documentId: document.id,
          highlighted: true,
        });
      }
    });
  }

  return results;
};