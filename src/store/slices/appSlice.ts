import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppState, RelatedSection, SearchResult, PersonaFilter } from '../../types';

const initialState: AppState = {
  documents: [],
  currentDocument: null,
  currentPage: 1,
  selectedSection: null,
  searchQuery: '',
  searchResults: [],
  personas: [
    { id: 'researcher', name: 'Researcher', description: 'Academic and research-focused insights', active: true },
    { id: 'business', name: 'Business', description: 'Business and strategy insights', active: false },
    { id: 'student', name: 'Student', description: 'Learning and educational insights', active: false },
  ],
  isInsightsPanelOpen: false,
  isPodcastMode: false,
  currentPodcast: [],
  loading: false,
  error: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setSelectedSection: (state, action: PayloadAction<RelatedSection | null>) => {
      state.selectedSection = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<SearchResult[]>) => {
      state.searchResults = action.payload;
    },
    togglePersona: (state, action: PayloadAction<string>) => {
      const persona = state.personas.find(p => p.id === action.payload);
      if (persona) {
        persona.active = !persona.active;
      }
    },
    toggleInsightsPanel: (state) => {
      state.isInsightsPanelOpen = !state.isInsightsPanelOpen;
    },
    togglePodcastMode: (state) => {
      state.isPodcastMode = !state.isPodcastMode;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setCurrentPage,
  setSelectedSection,
  setSearchQuery,
  setSearchResults,
  togglePersona,
  toggleInsightsPanel,
  togglePodcastMode,
  setLoading,
  setError,
  clearError,
} = appSlice.actions;

export default appSlice.reducer;