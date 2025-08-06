import React from 'react';
import { Quote, Target, TrendingUp } from 'lucide-react';

interface SnippetCardProps {
  snippet: string;
  relevanceScore: number;
  compact?: boolean;
  className?: string;
}

const SnippetCard: React.FC<SnippetCardProps> = ({ 
  snippet, 
  relevanceScore, 
  compact = false,
  className = ''
}) => {
  const getRelevanceIcon = () => {
    if (relevanceScore >= 0.9) return TrendingUp;
    if (relevanceScore >= 0.85) return Target;
    return Quote;
  };

  const getRelevanceColor = () => {
    if (relevanceScore >= 0.9) return 'text-green-600 bg-green-50 border-green-200';
    if (relevanceScore >= 0.85) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (relevanceScore >= 0.8) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const Icon = getRelevanceIcon();
  const colorClasses = getRelevanceColor();

  if (compact) {
    return (
      <div className={`${colorClasses} border rounded-lg p-3 ${className}`}>
        <div className="flex items-start space-x-2">
          <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p className="text-sm leading-relaxed">
            {snippet}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${colorClasses} border rounded-lg p-4 ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 rounded-lg bg-white/80 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium">
              Relevance Explanation
            </h4>
            <span className="text-xs font-semibold px-2 py-1 bg-white/80 rounded-full">
              {Math.round(relevanceScore * 100)}% match
            </span>
          </div>
          
          <p className="text-sm leading-relaxed">
            {snippet}
          </p>
          
          {!compact && (
            <div className="mt-3 flex items-center justify-between text-xs opacity-75">
              <span>
                {snippet.split(' ').length} words • {snippet.split('.').length} sentences
              </span>
              <span>
                {relevanceScore >= 0.9 ? 'Highly relevant' :
                 relevanceScore >= 0.85 ? 'Very relevant' :
                 relevanceScore >= 0.8 ? 'Relevant' : 'Somewhat relevant'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SnippetCard;