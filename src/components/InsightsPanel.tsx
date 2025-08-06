import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { toggleInsightsPanel } from '../store/slices/appSlice';
import { generateInsightsAsync, clearInsights } from '../store/slices/insightsSlice';
import { 
  X, 
  Lightbulb, 
  Brain, 
  AlertTriangle, 
  Sparkles, 
  RefreshCw,
  Download,
  Share2,
  Star,
  TrendingUp,
  HelpCircle
} from 'lucide-react';
import { Insight } from '../types';
import LoadingSpinner from './LoadingSpinner';

const InsightsPanel: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, selectedSection } = useSelector((state: RootState) => state.app);
  const { insights, isGenerating, error } = useSelector((state: RootState) => state.insights);
  const [activeTab, setActiveTab] = useState<'all' | 'key-insight' | 'did-you-know' | 'contradiction' | 'inspiration'>('all');

  const handleClose = () => {
    dispatch(toggleInsightsPanel());
  };

  const handleGenerateMore = () => {
    if (!currentDocument || !selectedSection) return;
    
    dispatch(generateInsightsAsync({
      documentId: currentDocument.id,
      sectionId: selectedSection.id,
      context: selectedSection.content,
    }));
  };

  const handleClearInsights = () => {
    dispatch(clearInsights());
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'key-insight':
        return Lightbulb;
      case 'did-you-know':
        return HelpCircle;
      case 'contradiction':
        return AlertTriangle;
      case 'inspiration':
        return Sparkles;
      default:
        return Brain;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'key-insight':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'did-you-know':
        return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'contradiction':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'inspiration':
        return 'text-purple-600 bg-purple-100 border-purple-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getInsightTitle = (type: string) => {
    switch (type) {
      case 'key-insight':
        return 'Key Insight';
      case 'did-you-know':
        return 'Did You Know?';
      case 'contradiction':
        return 'Contradiction';
      case 'inspiration':
        return 'Inspiration';
      default:
        return 'Insight';
    }
  };

  const filteredInsights = activeTab === 'all' 
    ? insights 
    : insights.filter(insight => insight.type === activeTab);

  const insightCounts = {
    all: insights.length,
    'key-insight': insights.filter(i => i.type === 'key-insight').length,
    'did-you-know': insights.filter(i => i.type === 'did-you-know').length,
    'contradiction': insights.filter(i => i.type === 'contradiction').length,
    'inspiration': insights.filter(i => i.type === 'inspiration').length,
  };

  return (
    <div className="bg-white rounded-lg shadow-xl max-w-4xl max-h-[90vh] w-full mx-4 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              AI Insights
            </h2>
            <p className="text-sm text-gray-600">
              Powered by GPT-4o • {insights.length} insights generated
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleGenerateMore}
            disabled={isGenerating || !selectedSection}
            className="btn-secondary flex items-center"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
            Generate More
          </button>
          
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 px-6 py-3 border-b border-gray-200 bg-gray-50">
        {[
          { id: 'all', label: 'All Insights' },
          { id: 'key-insight', label: 'Key Insights' },
          { id: 'did-you-know', label: 'Did You Know?' },
          { id: 'contradiction', label: 'Contradictions' },
          { id: 'inspiration', label: 'Inspirations' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            {tab.label}
            {insightCounts[tab.id as keyof typeof insightCounts] > 0 && (
              <span className="ml-1 text-xs bg-gray-200 text-gray-600 rounded-full px-1.5 py-0.5">
                {insightCounts[tab.id as keyof typeof insightCounts]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isGenerating && insights.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="large" text="Generating insights..." />
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Error Generating Insights
            </h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={handleGenerateMore}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        ) : filteredInsights.length === 0 ? (
          <div className="text-center py-12">
            <Brain className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Insights Yet
            </h3>
            <p className="text-gray-600 mb-4">
              {activeTab === 'all' 
                ? 'Select a section and click "Generate More" to get AI-powered insights'
                : `No ${getInsightTitle(activeTab).toLowerCase()} insights available`
              }
            </p>
            {selectedSection && (
              <button
                onClick={handleGenerateMore}
                disabled={isGenerating}
                className="btn-primary"
              >
                Generate Insights
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredInsights.map((insight) => {
              const Icon = getInsightIcon(insight.type);
              const colorClasses = getInsightColor(insight.type);
              
              return (
                <div
                  key={insight.id}
                  className={`border rounded-xl p-6 ${colorClasses}`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-white/80 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold">
                          {insight.title}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs bg-white/80 px-2 py-1 rounded-full font-medium">
                            {getInsightTitle(insight.type)}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500" />
                            <span className="text-xs font-medium">
                              {Math.round(insight.confidence * 100)}%
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-base leading-relaxed mb-4">
                        {insight.content}
                      </p>
                      
                      {insight.relatedSections.length > 0 && (
                        <div className="flex items-center space-x-2 text-xs opacity-75">
                          <TrendingUp className="w-3 h-3" />
                          <span>
                            Connected to {insight.relatedSections.length} related section{insight.relatedSections.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {insights.length > 0 && (
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>
              <strong>{insights.length}</strong> total insights
            </span>
            <span>
              Avg confidence: <strong>{Math.round(insights.reduce((acc, i) => acc + i.confidence, 0) / insights.length * 100)}%</strong>
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleClearInsights}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Clear All
            </button>
            <button className="btn-secondary text-sm">
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </button>
            <button className="btn-secondary text-sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsightsPanel;