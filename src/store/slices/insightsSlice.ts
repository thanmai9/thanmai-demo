import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Insight, PodcastSegment, GenerateInsightsRequest, GeneratePodcastRequest } from '../../types';
import { generateInsights, generatePodcast } from '../../services/llmService';

interface InsightsState {
  insights: Insight[];
  currentPodcast: PodcastSegment[];
  isGenerating: boolean;
  isPodcastPlaying: boolean;
  currentPodcastSegment: number;
  error: string | null;
}

const initialState: InsightsState = {
  insights: [],
  currentPodcast: [],
  isGenerating: false,
  isPodcastPlaying: false,
  currentPodcastSegment: 0,
  error: null,
};

// Async thunks
export const generateInsightsAsync = createAsyncThunk(
  'insights/generate',
  async (request: GenerateInsightsRequest, { rejectWithValue }) => {
    try {
      return await generateInsights(request);
    } catch (error) {
      return rejectWithValue('Failed to generate insights');
    }
  }
);

export const generatePodcastAsync = createAsyncThunk(
  'insights/generatePodcast',
  async (request: GeneratePodcastRequest, { rejectWithValue }) => {
    try {
      return await generatePodcast(request);
    } catch (error) {
      return rejectWithValue('Failed to generate podcast');
    }
  }
);

const insightsSlice = createSlice({
  name: 'insights',
  initialState,
  reducers: {
    addInsight: (state, action: PayloadAction<Insight>) => {
      state.insights.push(action.payload);
    },
    removeInsight: (state, action: PayloadAction<string>) => {
      state.insights = state.insights.filter(insight => insight.id !== action.payload);
    },
    clearInsights: (state) => {
      state.insights = [];
    },
    playPodcast: (state) => {
      state.isPodcastPlaying = true;
    },
    pausePodcast: (state) => {
      state.isPodcastPlaying = false;
    },
    nextPodcastSegment: (state) => {
      if (state.currentPodcastSegment < state.currentPodcast.length - 1) {
        state.currentPodcastSegment += 1;
      }
    },
    previousPodcastSegment: (state) => {
      if (state.currentPodcastSegment > 0) {
        state.currentPodcastSegment -= 1;
      }
    },
    setPodcastSegment: (state, action: PayloadAction<number>) => {
      state.currentPodcastSegment = action.payload;
    },
    clearPodcast: (state) => {
      state.currentPodcast = [];
      state.currentPodcastSegment = 0;
      state.isPodcastPlaying = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Generate insights
      .addCase(generateInsightsAsync.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateInsightsAsync.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.insights.push(...action.payload);
      })
      .addCase(generateInsightsAsync.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload as string;
      })
      // Generate podcast
      .addCase(generatePodcastAsync.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generatePodcastAsync.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.currentPodcast = action.payload;
        state.currentPodcastSegment = 0;
      })
      .addCase(generatePodcastAsync.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  addInsight,
  removeInsight,
  clearInsights,
  playPodcast,
  pausePodcast,
  nextPodcastSegment,
  previousPodcastSegment,
  setPodcastSegment,
  clearPodcast,
} = insightsSlice.actions;

export default insightsSlice.reducer;