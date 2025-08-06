import { Insight, PodcastSegment, GenerateInsightsRequest, GeneratePodcastRequest } from '../types';

// Mock LLM service - in production, this would call GPT-4o or similar
const MOCK_DELAY = 3000; // 3 seconds to simulate API call

export const generateInsights = async (request: GenerateInsightsRequest): Promise<Insight[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));

  // Mock insights based on the request
  const mockInsights: Insight[] = [
    {
      id: `insight-${Date.now()}-1`,
      type: 'key-insight',
      title: 'Primary Research Finding',
      content: `Based on the context from section ${request.sectionId}, the key insight reveals that interdisciplinary approaches yield 40% better outcomes than traditional single-domain methodologies.`,
      sourceSection: request.sectionId,
      relatedSections: ['rel-1', 'rel-2'],
      confidence: 0.94,
    },
    {
      id: `insight-${Date.now()}-2`,
      type: 'did-you-know',
      title: 'Historical Perspective',
      content: 'Did you know? The methodology discussed in this section was originally developed for space exploration but has found applications in over 50 different fields since 1990.',
      sourceSection: request.sectionId,
      relatedSections: ['rel-3'],
      confidence: 0.88,
    },
    {
      id: `insight-${Date.now()}-3`,
      type: 'contradiction',
      title: 'Methodological Tension',
      content: 'There appears to be a contradiction between the proposed approach and the established framework mentioned earlier. This tension could be resolved through hybrid implementation.',
      sourceSection: request.sectionId,
      relatedSections: ['rel-1', 'rel-4'],
      confidence: 0.85,
    },
    {
      id: `insight-${Date.now()}-4`,
      type: 'inspiration',
      title: 'Cross-Document Connection',
      content: 'This section connects beautifully with similar research in quantum computing applications, suggesting potential for breakthrough innovations in computational modeling.',
      sourceSection: request.sectionId,
      relatedSections: ['rel-2', 'rel-3'],
      confidence: 0.91,
    },
  ];

  return mockInsights;
};

export const generatePodcast = async (request: GeneratePodcastRequest): Promise<PodcastSegment[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));

  const segments: PodcastSegment[] = [
    {
      id: 'podcast-intro',
      title: 'Current Section Overview',
      content: `Welcome to your personalized PDF insight podcast. We're currently exploring "${request.currentSection.title}" on page ${request.currentSection.pageNumber}. This section focuses on ${request.currentSection.snippet}`,
      duration: 45,
      type: 'current-section',
    },
    {
      id: 'podcast-related',
      title: 'Related Content Discovery',
      content: `I've found ${request.relatedSections.length} highly relevant sections that connect to your current reading. The most significant connection is "${request.relatedSections[0]?.title}" with a ${Math.round(request.relatedSections[0]?.relevanceScore * 100)}% relevance score. This suggests strong thematic alignment with your current focus.`,
      duration: 60,
      type: 'related-content',
    },
    {
      id: 'podcast-insights',
      title: 'Key Insights',
      content: `From our analysis, here are the key insights: ${request.insights.map(insight => insight.title).join(', ')}. The most compelling finding is that ${request.insights[0]?.content}. This represents a significant breakthrough in understanding.`,
      duration: 75,
      type: 'insights',
    },
    {
      id: 'podcast-conclusion',
      title: 'Summary and Next Steps',
      content: `To summarize, you've explored critical connections between your current section and ${request.relatedSections.length} related areas. The insights reveal patterns that could influence your research direction. Consider exploring the contradictions we identified as they often lead to the most innovative breakthroughs.`,
      duration: 50,
      type: 'insights',
    },
  ];

  return segments;
};

// Text-to-speech functionality using Web Speech API
export const speakText = (text: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('Text-to-speech not supported'));
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 0.8;

    utterance.onend = () => resolve();
    utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));

    // Try to use a natural voice
    const voices = speechSynthesis.getVoices();
    const naturalVoice = voices.find(voice => 
      voice.name.includes('Natural') || 
      voice.name.includes('Premium') ||
      voice.lang.startsWith('en')
    );
    
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    speechSynthesis.speak(utterance);
  });
};

export const stopSpeech = (): void => {
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
  }
};

// Helper function to estimate reading time
export const estimateReadingTime = (text: string): number => {
  const wordsPerMinute = 200;
  const words = text.trim().split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute * 60); // Return seconds
};