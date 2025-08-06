import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from './store/store';
import { loadStoredDocuments } from './store/slices/documentsSlice';
import { setError } from './store/slices/appSlice';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import PDFViewer from './components/PDFViewer';
import RelatedSections from './components/RelatedSections';
import InsightsPanel from './components/InsightsPanel';
import PodcastPlayer from './components/PodcastPlayer';
import WelcomeScreen from './components/WelcomeScreen';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, isInsightsPanelOpen, isPodcastMode } = useSelector((state: RootState) => state.app);
  const { currentPodcast, isPodcastPlaying } = useSelector((state: RootState) => state.insights);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await dispatch(loadStoredDocuments()).unwrap();
      } catch (error) {
        dispatch(setError('Failed to load stored documents'));
      } finally {
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, [dispatch]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
        {/* Header */}
        <Header />
        
        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 flex-shrink-0">
            <Sidebar />
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex overflow-hidden">
            {currentDocument ? (
              <>
                {/* PDF Viewer */}
                <div className="flex-1 relative">
                  <PDFViewer />
                </div>

                {/* Right Panel - Related Sections */}
                <div className="w-96 border-l border-gray-200 bg-white flex flex-col">
                  <RelatedSections />
                </div>
              </>
            ) : (
              <div className="flex-1">
                <WelcomeScreen />
              </div>
            )}
          </div>
        </div>

        {/* Insights Panel - Overlay */}
        {isInsightsPanelOpen && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl max-h-[90vh] w-full mx-4 overflow-hidden">
              <InsightsPanel />
            </div>
          </div>
        )}

        {/* Podcast Player - Fixed Bottom */}
        {isPodcastMode && currentPodcast.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg">
            <PodcastPlayer />
          </div>
        )}

        {/* Global Loading Indicator */}
        {/* You can add a global loading state here if needed */}
      </div>
    </ErrorBoundary>
  );
}

export default App;