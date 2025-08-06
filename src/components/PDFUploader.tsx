import React, { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useDropzone } from 'react-dropzone';
import { AppDispatch } from '../store/store';
import { uploadDocument, processDocumentAsync } from '../store/slices/documentsSlice';
import { setCurrentDocument } from '../store/slices/documentsSlice';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from './LoadingSpinner';

const PDFUploader: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [uploadingFiles, setUploadingFiles] = useState<string[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const pdfFiles = acceptedFiles.filter(file => file.type === 'application/pdf');
    
    if (pdfFiles.length === 0) {
      toast.error('Please upload only PDF files');
      return;
    }

    if (acceptedFiles.length > pdfFiles.length) {
      toast.error('Some files were skipped - only PDF files are supported');
    }

    // Process each PDF file
    for (const file of pdfFiles) {
      try {
        setUploadingFiles(prev => [...prev, file.name]);
        
        // Upload the document
        const uploadResult = await dispatch(uploadDocument(file)).unwrap();
        
        // Set as current document if it's the first one
        if (pdfFiles.indexOf(file) === 0) {
          dispatch(setCurrentDocument(uploadResult));
        }

        // Start processing
        await dispatch(processDocumentAsync(uploadResult.id)).unwrap();
        
        toast.success(`${file.name} processed successfully!`);
        
      } catch (error) {
        console.error('Error processing file:', error);
        toast.error(`Failed to process ${file.name}`);
      } finally {
        setUploadingFiles(prev => prev.filter(name => name !== file.name));
      }
    }
  }, [dispatch]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    multiple: true,
    maxSize: 100 * 1024 * 1024, // 100MB max file size
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
          ${isDragActive && !isDragReject 
            ? 'border-primary-400 bg-primary-50' 
            : isDragReject 
            ? 'border-red-400 bg-red-50' 
            : 'border-gray-300 hover:border-gray-400 bg-gray-50 hover:bg-gray-100'
          }
        `}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center space-y-4">
          {isDragActive ? (
            isDragReject ? (
              <>
                <AlertCircle className="w-12 h-12 text-red-500" />
                <p className="text-red-600 font-medium">
                  Only PDF files are supported
                </p>
              </>
            ) : (
              <>
                <Upload className="w-12 h-12 text-primary-500" />
                <p className="text-primary-600 font-medium">
                  Drop your PDF files here
                </p>
              </>
            )
          ) : (
            <>
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <FileText className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Upload PDF Documents
                </p>
                <p className="text-gray-600 mb-4">
                  Drag & drop your PDF files here, or click to browse
                </p>
                <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                  <span>• Supports multiple files</span>
                  <span>• Max 100MB per file</span>
                  <span>• PDF format only</span>
                </div>
              </div>
              <button className="btn-primary">
                Choose Files
              </button>
            </>
          )}
        </div>
      </div>

      {/* Upload Progress */}
      {uploadingFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="text-sm font-medium text-gray-900">
            Processing Files...
          </h3>
          {uploadingFiles.map((fileName) => (
            <div key={fileName} className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <LoadingSpinner size="small" />
              <span className="text-sm text-blue-900">{fileName}</span>
              <span className="text-xs text-blue-600">Processing...</span>
            </div>
          ))}
        </div>
      )}

      {/* Upload Tips */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Tips for best results:</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Upload research papers, reports, or documents with clear structure</li>
          <li>• Text-based PDFs work better than scanned images</li>
          <li>• Documents with headings and sections provide better recommendations</li>
          <li>• Multiple related documents enable cross-document insights</li>
        </ul>
      </div>
    </div>
  );
};

export default PDFUploader;