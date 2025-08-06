import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { toggleInsightsPanel, togglePodcastMode, setSearchQuery } from '../store/slices/appSlice';
import { Search, Lightbulb, Headphones, FileText, Settings } from 'lucide-react';

const Header: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, searchQuery, isInsightsPanelOpen, isPodcastMode } = useSelector((state: RootState) => state.app);
  const { isGenerating } = useSelector((state: RootState) => state.insights);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(e.target.value));
  };

  const handleInsightsClick = () => {
    dispatch(toggleInsightsPanel());
  };

  const handlePodcastClick = () => {
    dispatch(togglePodcastMode());
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              PDF Reading Experience
            </h1>
            <p className="text-sm text-gray-500">
              Adobe India Hackathon 2025
            </p>
          </div>
        </div>

        {/* Search Bar */}
        {currentDocument && (
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search in document..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center space-x-3">
          {currentDocument && (
            <>
              {/* Insights Bulb */}
              <button
                onClick={handleInsightsClick}
                disabled={isGenerating}
                className={`relative p-2 rounded-lg transition-colors ${
                  isInsightsPanelOpen 
                    ? 'bg-yellow-100 text-yellow-700' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Generate Insights"
              >
                <Lightbulb className="w-5 h-5" />
                {isGenerating && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse" />
                )}
              </button>

              {/* Podcast Mode */}
              <button
                onClick={handlePodcastClick}
                disabled={isGenerating}
                className={`p-2 rounded-lg transition-colors ${
                  isPodcastMode 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                } ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Podcast Mode"
              >
                <Headphones className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Settings */}
          <button
            className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Current Document Info */}
      {currentDocument && (
        <div className="mt-3 flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center space-x-4">
            <span>
              <strong>Document:</strong> {currentDocument.name}
            </span>
            <span>
              <strong>Size:</strong> {(currentDocument.size / 1024 / 1024).toFixed(2)} MB
            </span>
            <span>
              <strong>Status:</strong> 
              <span className={`ml-1 capitalize ${
                currentDocument.processingStatus === 'completed' ? 'text-green-600' :
                currentDocument.processingStatus === 'processing' ? 'text-yellow-600' :
                currentDocument.processingStatus === 'error' ? 'text-red-600' :
                'text-gray-600'
              }`}>
                {currentDocument.processingStatus}
              </span>
            </span>
          </div>
          
          {currentDocument.recommendations && (
            <div className="text-primary-600">
              {currentDocument.recommendations.length} related sections found
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;