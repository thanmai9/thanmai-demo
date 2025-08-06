import React from 'react';
import { Upload, FileText, Zap, Lightbulb, Headphones, ArrowRight } from 'lucide-react';
import PDFUploader from './PDFUploader';

const WelcomeScreen: React.FC = () => {
  const features = [
    {
      icon: FileText,
      title: '100% Fidelity PDF Rendering',
      description: 'View PDFs with perfect quality using Adobe PDF Embed API with zoom and pan support.',
    },
    {
      icon: Zap,
      title: 'Related Sections (>80% Accuracy)',
      description: 'Automatically discover and highlight at least 3 relevant sections with high accuracy.',
    },
    {
      icon: Lightbulb,
      title: 'AI-Powered Insights',
      description: 'Get key insights, contradictions, and cross-document connections powered by GPT-4o.',
    },
    {
      icon: Headphones,
      title: 'Podcast Mode',
      description: 'Listen to 2-5 minute narrated overviews of your current section and related content.',
    },
  ];

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <FileText className="w-10 h-10 text-white" />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to PDF Reading Experience
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            An intelligent PDF reader that connects the dots between sections, 
            provides AI insights, and helps you explore content faster than ever before.
          </p>

          {/* Upload Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Get Started
            </h2>
            <p className="text-gray-600 mb-6">
              Upload your PDFs to begin discovering connections and insights
            </p>
            <PDFUploader />
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* How It Works */}
        <div className="bg-gray-50 rounded-2xl p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            How It Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Upload PDFs
              </h3>
              <p className="text-gray-600">
                Upload single or multiple PDFs. Previously uploaded documents are saved for reference.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Explore Connections
              </h3>
              <p className="text-gray-600">
                View related sections with relevance scores and click to navigate in under 2 seconds.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Generate Insights
              </h3>
              <p className="text-gray-600">
                Click the insights bulb for AI-powered analysis and listen to podcast summaries.
              </p>
            </div>
          </div>
        </div>

        {/* Performance Note */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <Zap className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Performance Optimized</h4>
              <p className="text-sm text-blue-700 mt-1">
                Base recommendations run offline on CPU (≤10 sec response time). 
                Advanced features like insights use online LLM when available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;