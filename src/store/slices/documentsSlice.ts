import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { PDFDocument, ProcessPDFResponse } from '../../types';
import { processDocument, saveDocumentToStorage, loadDocumentsFromStorage } from '../../services/documentService';

interface DocumentsState {
  items: PDFDocument[];
  currentDocument: PDFDocument | null;
  loading: boolean;
  error: string | null;
}

const initialState: DocumentsState = {
  items: [],
  currentDocument: null,
  loading: false,
  error: null,
};

// Async thunks
export const loadStoredDocuments = createAsyncThunk(
  'documents/loadStored',
  async () => {
    return await loadDocumentsFromStorage();
  }
);

export const uploadDocument = createAsyncThunk(
  'documents/upload',
  async (file: File, { rejectWithValue }) => {
    try {
      const document: PDFDocument = {
        id: Date.now().toString(),
        name: file.name,
        file,
        url: URL.createObjectURL(file),
        uploadedAt: new Date(),
        size: file.size,
        processingStatus: 'uploading',
      };
      
      // Save to storage immediately
      await saveDocumentToStorage(document);
      
      return document;
    } catch (error) {
      return rejectWithValue('Failed to upload document');
    }
  }
);

export const processDocumentAsync = createAsyncThunk(
  'documents/process',
  async (documentId: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { documents: DocumentsState };
      const document = state.documents.items.find(d => d.id === documentId);
      
      if (!document) {
        throw new Error('Document not found');
      }

      const result = await processDocument(document.file);
      
      return { documentId, result };
    } catch (error) {
      return rejectWithValue('Failed to process document');
    }
  }
);

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    setCurrentDocument: (state, action: PayloadAction<PDFDocument | null>) => {
      state.currentDocument = action.payload;
    },
    removeDocument: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(doc => doc.id !== action.payload);
      if (state.currentDocument?.id === action.payload) {
        state.currentDocument = null;
      }
    },
    updateDocument: (state, action: PayloadAction<Partial<PDFDocument> & { id: string }>) => {
      const index = state.items.findIndex(doc => doc.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload };
        if (state.currentDocument?.id === action.payload.id) {
          state.currentDocument = { ...state.currentDocument, ...action.payload };
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Load stored documents
      .addCase(loadStoredDocuments.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      // Upload document
      .addCase(uploadDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.loading = false;
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Process document
      .addCase(processDocumentAsync.pending, (state, action) => {
        const documentId = action.meta.arg;
        const document = state.items.find(d => d.id === documentId);
        if (document) {
          document.processingStatus = 'processing';
        }
      })
      .addCase(processDocumentAsync.fulfilled, (state, action) => {
        const { documentId, result } = action.payload;
        const document = state.items.find(d => d.id === documentId);
        if (document) {
          document.processingStatus = 'completed';
          document.outline = result.outline;
          document.recommendations = result.recommendations;
          document.insights = result.insights;
        }
        if (state.currentDocument?.id === documentId) {
          state.currentDocument = document || null;
        }
      })
      .addCase(processDocumentAsync.rejected, (state, action) => {
        const documentId = action.meta.arg;
        const document = state.items.find(d => d.id === documentId);
        if (document) {
          document.processingStatus = 'error';
        }
        state.error = action.payload as string;
      });
  },
});

export const { setCurrentDocument, removeDocument, updateDocument } = documentsSlice.actions;
export default documentsSlice.reducer;