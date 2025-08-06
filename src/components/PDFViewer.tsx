import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setCurrentPage } from '../store/slices/appSlice';
import { AlertCircle, Loader, ZoomIn, ZoomOut, RotateCw, Download } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

// Adobe PDF Embed API client ID - replace with your actual client ID
const ADOBE_CLIENT_ID = 'YOUR_ADOBE_CLIENT_ID';

declare global {
  interface Window {
    AdobeDC: any;
  }
}

const PDFViewer: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, currentPage } = useSelector((state: RootState) => state.app);
  const viewerRef = useRef<HTMLDivElement>(null);
  const adobeViewRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewerReady, setViewerReady] = useState(false);

  useEffect(() => {
    if (!currentDocument || !viewerRef.current) return;

    const initializePDFViewer = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Wait for Adobe DC View SDK to load
        if (!window.AdobeDC) {
          throw new Error('Adobe PDF Embed API not loaded');
        }

        // Clear previous viewer if exists
        if (adobeViewRef.current) {
          adobeViewRef.current = null;
        }

        // Clear the container
        if (viewerRef.current) {
          viewerRef.current.innerHTML = '';
        }

        // Initialize Adobe DC View
        const adobeDCView = new window.AdobeDC.View({
          clientId: ADOBE_CLIENT_ID,
          divId: viewerRef.current.id,
        });

        adobeViewRef.current = adobeDCView;

        // Configure viewer options
        const previewConfig = {
          embedMode: 'SIZED_CONTAINER',
          showAnnotationTools: false,
          showLeftHandPanel: false,
          showDownloadPDF: true,
          showPrintPDF: true,
          showZoomControl: true,
          defaultViewMode: 'FIT_PAGE',
          enableFormFilling: false,
        };

        // Load the PDF
        await adobeDCView.previewFile({
          content: { location: { url: currentDocument.url } },
          metaData: { fileName: currentDocument.name }
        }, previewConfig);

        // Register event callbacks
        adobeDCView.registerCallback(
          window.AdobeDC.View.Enum.CallbackType.EVENT_LISTENER,
          (event: any) => {
            if (event.type === 'PAGE_VIEW') {
              dispatch(setCurrentPage(event.data.pageNumber));
            }
          },
          { enablePDFAnalytics: true }
        );

        setViewerReady(true);
        setIsLoading(false);

      } catch (err) {
        console.error('Error initializing PDF viewer:', err);
        setError('Failed to load PDF viewer. Please check your Adobe API configuration.');
        setIsLoading(false);
      }
    };

    initializePDFViewer();

    return () => {
      if (adobeViewRef.current) {
        adobeViewRef.current = null;
      }
    };
  }, [currentDocument, dispatch]);

  // Navigate to specific page
  useEffect(() => {
    if (adobeViewRef.current && viewerReady && currentPage) {
      try {
        adobeViewRef.current.getAPIs().then((apis: any) => {
          apis.gotoLocation(currentPage);
        });
      } catch (err) {
        console.error('Error navigating to page:', err);
      }
    }
  }, [currentPage, viewerReady]);

  const handleZoomIn = () => {
    if (adobeViewRef.current && viewerReady) {
      adobeViewRef.current.getAPIs().then((apis: any) => {
        apis.zoomIn();
      });
    }
  };

  const handleZoomOut = () => {
    if (adobeViewRef.current && viewerReady) {
      adobeViewRef.current.getAPIs().then((apis: any) => {
        apis.zoomOut();
      });
    }
  };

  const handleRotate = () => {
    if (adobeViewRef.current && viewerReady) {
      adobeViewRef.current.getAPIs().then((apis: any) => {
        apis.rotatePages();
      });
    }
  };

  const handleDownload = () => {
    if (currentDocument) {
      const link = document.createElement('a');
      link.href = currentDocument.url;
      link.download = currentDocument.name;
      link.click();
    }
  };

  if (!currentDocument) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Document Selected
          </h3>
          <p className="text-gray-600">
            Select a document from the sidebar to start reading
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            PDF Viewer Error
          </h3>
          <p className="text-gray-600 mb-4">
            {error}
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left">
            <h4 className="text-sm font-medium text-yellow-800 mb-2">
              Setup Required:
            </h4>
            <ol className="text-sm text-yellow-700 space-y-1 list-decimal list-inside">
              <li>Get Adobe PDF Embed API credentials</li>
              <li>Replace ADOBE_CLIENT_ID in PDFViewer.tsx</li>
              <li>Ensure proper CORS configuration</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Viewer Controls */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">
            {currentDocument.name}
          </span>
          {currentPage && (
            <span className="text-sm text-gray-500">
              • Page {currentPage}
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleZoomOut}
            disabled={!viewerReady}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleZoomIn}
            disabled={!viewerReady}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={handleRotate}
            disabled={!viewerReady}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            title="Rotate"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <div className="w-px h-6 bg-gray-300" />

          <button
            onClick={handleDownload}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            title="Download PDF"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PDF Viewer Container */}
      <div className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
            <LoadingSpinner size="large" text="Loading PDF..." />
          </div>
        )}
        
        <div
          ref={viewerRef}
          id={`adobe-dc-view-${currentDocument.id}`}
          className="w-full h-full"
        />
      </div>

      {/* Processing Status */}
      {currentDocument.processingStatus !== 'completed' && (
        <div className="px-4 py-2 bg-blue-50 border-t border-blue-200">
          <div className="flex items-center space-x-2">
            {currentDocument.processingStatus === 'processing' && (
              <Loader className="w-4 h-4 text-blue-600 animate-spin" />
            )}
            <span className="text-sm text-blue-700">
              {currentDocument.processingStatus === 'processing' 
                ? 'Processing document for recommendations...' 
                : `Status: ${currentDocument.processingStatus}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PDFViewer;