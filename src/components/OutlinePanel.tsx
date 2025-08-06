import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { setCurrentPage } from '../store/slices/appSlice';
import { ChevronRight, ChevronDown, FileText, Hash } from 'lucide-react';
import { OutlineItem } from '../types';

interface OutlineItemProps {
  item: OutlineItem;
  level: number;
  onNavigate: (pageNumber: number) => void;
}

const OutlineItemComponent: React.FC<OutlineItemProps> = ({ item, level, onNavigate }) => {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first two levels

  const handleClick = () => {
    onNavigate(item.pageNumber);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const indentClass = {
    1: 'pl-0',
    2: 'pl-4',
    3: 'pl-8',
  }[level] || 'pl-12';

  return (
    <div>
      <div
        className={`${indentClass} flex items-center py-2 px-2 rounded-lg hover:bg-gray-100 cursor-pointer group transition-colors`}
        onClick={handleClick}
      >
        {item.children && item.children.length > 0 ? (
          <button
            onClick={handleToggle}
            className="mr-2 p-0.5 hover:bg-gray-200 rounded"
          >
            {isExpanded ? (
              <ChevronDown className="w-3 h-3 text-gray-500" />
            ) : (
              <ChevronRight className="w-3 h-3 text-gray-500" />
            )}
          </button>
        ) : (
          <div className="w-4 mr-2" />
        )}

        <div className="flex items-center flex-1 min-w-0">
          <Hash className={`w-3 h-3 mr-2 flex-shrink-0 ${
            level === 1 ? 'text-primary-500' :
            level === 2 ? 'text-gray-500' :
            'text-gray-400'
          }`} />
          
          <span className={`flex-1 text-sm truncate ${
            level === 1 ? 'font-semibold text-gray-900' :
            level === 2 ? 'font-medium text-gray-800' :
            'text-gray-700'
          }`}>
            {item.title}
          </span>
          
          <span className="text-xs text-gray-500 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
            p.{item.pageNumber}
          </span>
        </div>
      </div>

      {item.children && item.children.length > 0 && isExpanded && (
        <div className="mt-1">
          {item.children.map((child) => (
            <OutlineItemComponent
              key={child.id}
              item={child}
              level={level + 1}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const OutlinePanel: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument } = useSelector((state: RootState) => state.app);

  const handleNavigate = (pageNumber: number) => {
    dispatch(setCurrentPage(pageNumber));
    // Here you would also trigger PDF viewer navigation
    // This will be implemented in the PDFViewer component
  };

  if (!currentDocument || !currentDocument.outline) {
    return (
      <div className="p-4 text-center">
        <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500 text-sm">
          No outline available
        </p>
        <p className="text-gray-400 text-xs mt-1">
          Document structure will appear here after processing
        </p>
      </div>
    );
  }

  const totalSections = currentDocument.outline.reduce((count, item) => {
    return count + 1 + (item.children ? item.children.length : 0);
  }, 0);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">
            Document Outline
          </h3>
          <span className="text-xs text-gray-500">
            {totalSections} sections
          </span>
        </div>
      </div>

      {/* Outline Tree */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-1">
          {currentDocument.outline.map((item) => (
            <OutlineItemComponent
              key={item.id}
              item={item}
              level={1}
              onNavigate={handleNavigate}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <p className="text-xs text-gray-600">
          Click any section to navigate directly to that page
        </p>
      </div>
    </div>
  );
};

export default OutlinePanel;