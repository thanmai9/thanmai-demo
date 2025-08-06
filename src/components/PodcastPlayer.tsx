import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { 
  playPodcast, 
  pausePodcast, 
  nextPodcastSegment, 
  previousPodcastSegment,
  setPodcastSegment,
  clearPodcast,
  generatePodcastAsync
} from '../store/slices/insightsSlice';
import { togglePodcastMode } from '../store/slices/appSlice';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  X,
  Headphones,
  Clock,
  Mic,
  Download
} from 'lucide-react';
import { speakText, stopSpeech } from '../services/llmService';

const PodcastPlayer: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentDocument, selectedSection } = useSelector((state: RootState) => state.app);
  const { 
    currentPodcast, 
    isPodcastPlaying, 
    currentPodcastSegment, 
    isGenerating 
  } = useSelector((state: RootState) => state.insights);
  
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const currentSegment = currentPodcast[currentPodcastSegment];

  useEffect(() => {
    if (!currentPodcast.length && currentDocument && selectedSection) {
      // Generate podcast if not exists
      const relatedSections = currentDocument.recommendations?.filter(r => r.relevanceScore > 0.8) || [];
      const insights = currentDocument.insights || [];
      
      dispatch(generatePodcastAsync({
        currentSection: selectedSection,
        relatedSections,
        insights,
      }));
    }
  }, [currentPodcast.length, currentDocument, selectedSection, dispatch]);

  const handlePlayPause = async () => {
    if (!currentSegment) return;

    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
      dispatch(pausePodcast());
    } else {
      try {
        setIsPlaying(true);
        dispatch(playPodcast());
        
        // Use Web Speech API for text-to-speech
        await speakText(currentSegment.content);
        
        // Auto-advance to next segment
        if (currentPodcastSegment < currentPodcast.length - 1) {
          dispatch(nextPodcastSegment());
        } else {
          setIsPlaying(false);
          dispatch(pausePodcast());
        }
      } catch (error) {
        console.error('Speech synthesis error:', error);
        setIsPlaying(false);
        dispatch(pausePodcast());
      }
    }
  };

  const handlePrevious = () => {
    stopSpeech();
    setIsPlaying(false);
    dispatch(pausePodcast());
    dispatch(previousPodcastSegment());
  };

  const handleNext = () => {
    stopSpeech();
    setIsPlaying(false);
    dispatch(pausePodcast());
    dispatch(nextPodcastSegment());
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    
    // Update speech synthesis volume
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel(); // Stop current speech
      // Volume will be applied to next utterance
    }
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      stopSpeech();
      setIsPlaying(false);
      dispatch(pausePodcast());
    }
  };

  const handleClose = () => {
    stopSpeech();
    setIsPlaying(false);
    dispatch(clearPodcast());
    dispatch(togglePodcastMode());
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTotalDuration = () => {
    return currentPodcast.reduce((total, segment) => total + segment.duration, 0);
  };

  const getSegmentIcon = (type: string) => {
    switch (type) {
      case 'current-section':
        return '📄';
      case 'related-content':
        return '🔗';
      case 'insights':
        return '💡';
      default:
        return '🎵';
    }
  };

  if (isGenerating) {
    return (
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex items-center justify-center space-x-3">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <Mic className="w-4 h-4 text-primary-600 animate-pulse" />
          </div>
          <span className="text-sm text-gray-600">
            Generating podcast content...
          </span>
        </div>
      </div>
    );
  }

  if (!currentPodcast.length) {
    return null;
  }

  return (
    <div className="bg-white border-t border-gray-200 shadow-lg">
      {/* Main Player */}
      <div className="flex items-center justify-between p-4">
        {/* Current Segment Info */}
        <div className="flex items-center space-x-4 flex-1 min-w-0">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Headphones className="w-6 h-6 text-primary-600" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate">
              {currentSegment?.title || 'Podcast Overview'}
            </h3>
            <div className="flex items-center space-x-3 text-xs text-gray-500">
              <span>
                {getSegmentIcon(currentSegment?.type || '')} Segment {currentPodcastSegment + 1} of {currentPodcast.length}
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{formatTime(getTotalDuration())}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrevious}
            disabled={currentPodcastSegment === 0}
            className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            onClick={handlePlayPause}
            className="w-10 h-10 bg-primary-500 hover:bg-primary-600 text-white rounded-full flex items-center justify-center transition-colors"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </button>

          <button
            onClick={handleNext}
            disabled={currentPodcastSegment === currentPodcast.length - 1}
            className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Volume and Actions */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleMute}
              className="p-1 text-gray-600 hover:text-gray-900"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-16 h-1 bg-gray-300 rounded-full appearance-none cursor-pointer"
            />
          </div>

          <button
            className="p-2 text-gray-600 hover:text-gray-900"
            title="Download Audio"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={handleClose}
            className="p-2 text-gray-600 hover:text-gray-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-4 pb-4">
        <div className="flex items-center space-x-3 text-xs text-gray-500">
          <span>{formatTime(currentTime)}</span>
          
          <div
            ref={progressRef}
            className="flex-1 h-1 bg-gray-200 rounded-full cursor-pointer"
          >
            <div 
              className="h-full bg-primary-500 rounded-full transition-all"
              style={{ 
                width: `${((currentPodcastSegment + 1) / currentPodcast.length) * 100}%` 
              }}
            />
          </div>
          
          <span>{formatTime(getTotalDuration())}</span>
        </div>
      </div>

      {/* Segments List */}
      <div className="border-t border-gray-200 bg-gray-50 px-4 py-3">
        <div className="flex space-x-3 overflow-x-auto">
          {currentPodcast.map((segment, index) => (
            <button
              key={segment.id}
              onClick={() => dispatch(setPodcastSegment(index))}
              className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs transition-colors ${
                index === currentPodcastSegment
                  ? 'bg-primary-100 text-primary-700 font-medium'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="mr-1">{getSegmentIcon(segment.type)}</span>
              {segment.title}
            </button>
          ))}
        </div>
      </div>

      {/* Current Segment Text Preview */}
      {currentSegment && (
        <div className="border-t border-gray-200 px-4 py-3 bg-gray-50">
          <p className="text-sm text-gray-700 line-clamp-2">
            {currentSegment.content}
          </p>
        </div>
      )}
    </div>
  );
};

export default PodcastPlayer;