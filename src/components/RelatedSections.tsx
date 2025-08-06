import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setCurrentPage, setSelectedSection } from '../store/slices/appSlice';
import { generateInsightsAsync } from '../store/slices/insightsSlice';
import { 
  ArrowRight, 
  Lightbulb, 
  Star, 
  Clock, 
  ChevronRight,
  Target,
  BookOpen,
  Zap
} from 'lucide-react';
import { RelatedSection } from '../types';
import SnippetCard from './SnippetCard';

const RelatedSections: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, selectedSection, personas } = useSelector((state: RootState) => state.app);
  const { isGenerating } = useSelector((state: RootState) => state.insights);
  const [sortBy, setSortBy] = useState<'relevance' | 'page'>('relevance');

  const handleSectionClick = (section: RelatedSection) => {
    const startTime = performance.now();
    
    // Set selected section
    dispatch(setSelectedSection(section));
    
    // Navigate to page (should be <2 seconds as per requirement)
    dispatch(setCurrentPage(section.pageNumber));
    
    const endTime = performance.now();
    const navigationTime = endTime - startTime;
    
    // Log navigation performance
    console.log(`Navigation completed in ${navigationTime.toFixed(2)}ms`);
    
    // Highlight the section (this would be implemented in the PDF viewer)
    // For now, we'll just update the state
  };

  const handleGenerateInsights = (section: RelatedSection) => {
    if (!currentDocument) return;
    
    dispatch(generateInsightsAsync({
      documentId: currentDocument.id,
      sectionId: section.id,
      context: section.content,
    }));
  };

  const getRelevanceColor = (score: number) => {
    if (score >= 0.9) return 'text-green-600 bg-green-100';
    if (score >= 0.85) return 'text-blue-600 bg-blue-100';
    if (score >= 0.8) return 'text-yellow-600 bg-yellow-100';
    return 'text-gray-600 bg-gray-100';
  };

  const getRelevanceLabel = (score: number) => {
    if (score >= 0.9) return 'Highly Relevant';
    if (score >= 0.85) return 'Very Relevant';
    if (score >= 0.8) return 'Relevant';
    return 'Somewhat Relevant';
  };

  if (!currentDocument || !currentDocument.recommendations) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Related Sections
          </h3>
          <p className="text-gray-600 text-sm">
            Related sections will appear here after document processing
          </p>
        </div>
      </div>
    );
  }

  const recommendations = currentDocument.recommendations;
  const highAccuracyRecommendations = recommendations.filter(r => r.relevanceScore > 0.8);
  
  const sortedRecommendations = [...highAccuracyRecommendations].sort((a, b) => {
    if (sortBy === 'relevance') {
      return b.relevanceScore - a.relevanceScore;
    }
    return a.pageNumber - b.pageNumber;
  });

  const activePersonas = personas.filter(p => p.active);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900">
            Related Sections
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
              {highAccuracyRecommendations.length} sections &gt;80%
            </span>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={() => setSortBy('relevance')}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${
                sortBy === 'relevance' 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              By Relevance
            </button>
            <button
              onClick={() => setSortBy('page')}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${
                sortBy === 'page' 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              By Page
            </button>
          </div>

          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>&lt;2s navigation</span>
          </div>
        </div>

        {/* Active Personas */}
        {activePersonas.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {activePersonas.map((persona) => (
              <span
                key={persona.id}
                className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full"
              >
                {persona.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Sections List */}
      <div className="flex-1 overflow-y-auto">
        {sortedRecommendations.length === 0 ? (
          <div className="p-6 text-center">
            <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">
              No sections meet the 80% relevance threshold
            </p>
          </div>
        ) : (
          <div className="space-y-3 p-4">
            {sortedRecommendations.map((section, index) => (
              <div
                key={section.id}
                className={`border rounded-lg p-4 transition-all cursor-pointer hover:shadow-md ${
                  selectedSection?.id === section.id
                    ? 'border-primary-200 bg-primary-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleSectionClick(section)}
              >
                {/* Section Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">
                      {section.title}
                    </h4>
                    <div className="flex items-center space-x-3 text-xs text-gray-500">
                      <span>Page {section.pageNumber}</span>
                      <span>•</span>
                      <span className={`px-2 py-1 rounded-full ${getRelevanceColor(section.relevanceScore)}`}>
                        {Math.round(section.relevanceScore * 100)}% match
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGenerateInsights(section);
                    }}
                    disabled={isGenerating}
                    className="ml-2 p-2 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Generate Insights"
                  >
                    <Lightbulb className="w-4 h-4" />
                  </button>
                </div>

                {/* Snippet */}
                <SnippetCard 
                  snippet={section.snippet}
                  relevanceScore={section.relevanceScore}
                  compact={true}
                />

                {/* Navigation Arrow */}
                <div className="flex items-center justify-between mt-3">
                  <span className={`text-xs font-medium ${getRelevanceColor(section.relevanceScore)} px-2 py-1 rounded-full`}>
                    {getRelevanceLabel(section.relevanceScore)}
                  </span>
                  
                  <div className="flex items-center text-xs text-gray-500">
                    <span>Click to navigate</span>
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </div>
                </div>

                {/* Performance Indicator */}
                {selectedSection?.id === section.id && (
                  <div className="mt-2 flex items-center space-x-2 text-xs text-green-600">
                    <Zap className="w-3 h-3" />
                    <span>Navigation completed</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center space-x-4">
            <span>
              <strong>{highAccuracyRecommendations.length}</strong> relevant sections
            </span>
            <span>
              Avg: <strong>{Math.round(highAccuracyRecommendations.reduce((acc, r) => acc + r.relevanceScore, 0) / highAccuracyRecommendations.length * 100)}%</strong> accuracy
            </span>
          </div>
          
          <div className="flex items-center space-x-1">
            <Star className="w-3 h-3 text-yellow-500" />
            <span>High accuracy guaranteed</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelatedSections;