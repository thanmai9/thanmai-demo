import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setCurrentDocument, removeDocument } from '../store/slices/documentsSlice';
import { setCurrentPage, togglePersona } from '../store/slices/appSlice';
import { 
  FileText, 
  Upload, 
  Trash2, 
  ChevronRight, 
  ChevronDown, 
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader
} from 'lucide-react';
import PDFUploader from './PDFUploader';
import OutlinePanel from './OutlinePanel';
import PersonaSelector from './PersonaSelector';

const Sidebar: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, personas } = useSelector((state: RootState) => state.app);
  const { items: documents } = useSelector((state: RootState) => state.documents);
  const [activeTab, setActiveTab] = useState<'documents' | 'outline' | 'personas'>('documents');
  const [showUploader, setShowUploader] = useState(false);

  const handleDocumentSelect = (document: any) => {
    dispatch(setCurrentDocument(document));
  };

  const handleDocumentDelete = (e: React.MouseEvent, documentId: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this document?')) {
      dispatch(removeDocument(documentId));
    }
  };

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'processing':
        return <Loader className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const tabs = [
    { id: 'documents', label: 'Documents', count: documents.length },
    { id: 'outline', label: 'Outline', disabled: !currentDocument },
    { id: 'personas', label: 'Personas', count: personas.filter(p => p.active).length },
  ];

  return (
    <div className="sidebar-panel h-full flex flex-col">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              disabled={tab.disabled}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-100 text-primary-700'
                  : tab.disabled
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="ml-1 text-xs bg-gray-200 text-gray-600 rounded-full px-1.5 py-0.5">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'documents' && (
          <div className="h-full flex flex-col">
            {/* Upload Button */}
            <div className="p-4 border-b border-gray-200">
              <button
                onClick={() => setShowUploader(!showUploader)}
                className="w-full btn-primary flex items-center justify-center"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload PDFs
              </button>
            </div>

            {/* Uploader */}
            {showUploader && (
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <PDFUploader />
              </div>
            )}

            {/* Documents List */}
            <div className="flex-1 overflow-y-auto p-4">
              {documents.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-sm">
                    No documents uploaded yet
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    Upload PDFs to get started
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map((document) => (
                    <div
                      key={document.id}
                      onClick={() => handleDocumentSelect(document)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors group ${
                        currentDocument?.id === document.id
                          ? 'border-primary-200 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <h3 className="text-sm font-medium text-gray-900 truncate">
                              {document.name}
                            </h3>
                          </div>
                          
                          <div className="flex items-center space-x-3 text-xs text-gray-500">
                            <span>{formatFileSize(document.size)}</span>
                            <span>{formatDate(document.uploadedAt)}</span>
                          </div>

                          <div className="flex items-center space-x-2 mt-2">
                            {getStatusIcon(document.processingStatus)}
                            <span className="text-xs text-gray-600 capitalize">
                              {document.processingStatus}
                            </span>
                            {document.recommendations && (
                              <span className="text-xs text-primary-600">
                                {document.recommendations.length} sections
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={(e) => handleDocumentDelete(e, document.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'outline' && currentDocument && (
          <OutlinePanel />
        )}

        {activeTab === 'personas' && (
          <PersonaSelector />
        )}
      </div>
    </div>
  );
};

export default Sidebar;