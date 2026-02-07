'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { deepSeekAI } from '@/lib/deepseek-ai';
import { Suspense } from 'react';

function CreatePageContent() {
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [selectedFestival, setSelectedFestival] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  
  useEffect(() => {
    const mode = searchParams?.get('mode');
    if (mode === 'ai') {
      setShowAIModal(true);
    }
  }, [searchParams]);

  const festivals = [
    { id: 'diwali', name: 'Diwali', icon: '🪔' },
    { id: 'holi', name: 'Holi', icon: '🎨' },
    { id: 'christmas', name: 'Christmas', icon: '🎄' },
    { id: 'eid', name: 'Eid', icon: '🌙' },
    { id: 'new-year', name: 'New Year', icon: '🎆' },
    { id: 'wedding', name: 'Wedding', icon: '💒' },
    { id: 'birthday', name: 'Birthday', icon: '🎂' },
    { id: 'business', name: 'Business', icon: '🏢' }
  ];

  const createOptions = [
    {
      id: 'photo-editor',
      title: 'Photo Editor',
      description: 'Full canvas editor with advanced tools',
      icon: 'ri-image-edit-line',
      gradient: 'from-green-500 to-teal-500',
      features: ['Pinch-zoom', 'Filters', 'Layers', 'Pro tools']
    },
    {
      id: 'canvas-editor',
      title: 'Canvas Editor',
      description: 'Create from blank canvas',
      icon: 'ri-artboard-line',
      gradient: 'from-blue-500 to-cyan-500',
      features: ['Custom sizes', 'Shapes', 'Text', 'Backgrounds']
    },
    {
      id: 'template',
      title: 'Use Template',
      description: 'Start with pre-designed template',
      icon: 'ri-layout-line',
      gradient: 'from-purple-500 to-pink-500',
      features: ['500+ templates', 'Pro designs', 'Easy edit', 'All festivals']
    },
    {
      id: 'ai',
      title: 'AI Generator',
      description: 'Let AI create a poster for you',
      icon: 'ri-magic-line',
      gradient: 'from-orange-500 to-red-500',
      features: ['Smart design', 'Auto layout', 'AI content', 'DeepSeek']
    }
  ];

  const quickTemplates = [
    { id: 1, name: 'Diwali Sale', category: 'diwali', image: 'https://readdy.ai/api/search-image?query=Beautiful%20Diwali%20sale%20poster&width=150&height=200&seq=quick1&orientation=portrait' },
    { id: 2, name: 'New Year Party', category: 'new-year', image: 'https://readdy.ai/api/search-image?query=Exciting%20New%20Year%20party%20poster&width=150&height=200&seq=quick2&orientation=portrait' },
    { id: 3, name: 'Business Launch', category: 'business', image: 'https://readdy.ai/api/search-image?query=Professional%20business%20launch%20poster&width=150&height=200&seq=quick3&orientation=portrait' },
    { id: 4, name: 'Wedding Invite', category: 'wedding', image: 'https://readdy.ai/api/search-image?query=Elegant%20wedding%20invitation&width=150&height=200&seq=quick4&orientation=portrait' }
  ];

  const handleCreateOption = (optionId: string) => {
    if (optionId === 'photo-editor') {
      router.push('/create/photo-editor');
    } else if (optionId === 'template') {
      router.push('/templates');
    } else if (optionId === 'canvas-editor') {
      router.push('/create/canvas-editor');
    } else if (optionId === 'ai') {
      setShowAIModal(true);
    }
  };

  const handleAIGeneration = async () => {
    if (!aiPrompt.trim() || !selectedFestival) return;
    
    setIsGenerating(true);
    try {
      const content = await deepSeekAI.generatePosterContent(aiPrompt, selectedFestival);
      const params = new URLSearchParams({
        mode: 'ai',
        content: JSON.stringify(content),
        festival: selectedFestival
      });
      router.push(`/create/canvas-editor?${params.toString()}`);
    } catch (error) {
      console.error('AI generation failed:', error);
      alert('AI generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
      setShowAIModal(false);
    }
  };

  return (
    <div className="container-responsive">
      {/* Header */}
      <div className="py-4 sm:py-6 lg:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Create Poster</h1>
        <p className="text-gray-600 text-sm sm:text-base">Choose how you want to start creating</p>
      </div>

      {/* Create Options */}
      <div className="grid gap-3 sm:gap-4 mb-8">
        {createOptions.map((option) => (
          <button
            key={option.id}
            onClick={() => handleCreateOption(option.id)}
            className="w-full bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-200 text-left"
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <div className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r ${option.gradient} rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0`}>
                <i className={`${option.icon} text-xl sm:text-2xl text-white`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">{option.title}</h3>
                <p className="text-gray-600 text-sm">{option.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {option.features.map((feature, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
              <i className="ri-arrow-right-s-line text-xl sm:text-2xl text-gray-400 flex-shrink-0"></i>
            </div>
          </button>
        ))}
      </div>

      {/* Quick Templates */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Quick Templates</h2>
          <Link href="/templates" className="text-blue-500 text-sm font-medium hover:text-blue-600">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {quickTemplates.map((template) => (
            <Link key={template.id} href={`/templates/${template.id}`}>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-200">
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={template.image}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 sm:p-3">
                  <h3 className="font-medium text-gray-900 text-sm truncate">{template.name}</h3>
                  <span className="text-xs text-gray-500 capitalize">{template.category}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Teaser */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white mb-8">
        <div className="flex items-start gap-3 sm:gap-4">
          <i className="ri-magic-line text-2xl sm:text-3xl mt-1"></i>
          <div className="flex-1">
            <h3 className="font-bold text-lg sm:text-xl mb-1">AI Poster Generator</h3>
            <p className="text-orange-100 text-sm sm:text-base mb-3">Powered by DeepSeek AI</p>
            <p className="text-orange-100 text-sm mb-4">
              Describe your event and let AI create the perfect poster automatically
            </p>
            <button 
              onClick={() => setShowAIModal(true)}
              className="bg-white text-orange-600 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-sm font-medium hover:bg-orange-50 transition-colors"
            >
              Try AI Generator
            </button>
          </div>
        </div>
      </div>

      {/* Recent Creations */}
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900 text-base sm:text-lg">Recent Creations</h2>
          <Link href="/history" className="text-blue-500 text-sm font-medium hover:text-blue-600">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center">
              <i className="ri-image-line text-xl sm:text-2xl text-gray-400"></i>
            </div>
          ))}
        </div>
      </div>

      {/* AI Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900">AI Poster Generator</h3>
                <button
                  onClick={() => setShowAIModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              {/* Festival Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Festival</label>
                <div className="grid grid-cols-4 gap-2">
                  {festivals.map((festival) => (
                    <button
                      key={festival.id}
                      onClick={() => setSelectedFestival(festival.id)}
                      className={`p-2 rounded-lg border-2 text-center transition-all ${
                        selectedFestival === festival.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-xl block mb-1">{festival.icon}</span>
                      <span className="text-xs text-gray-700">{festival.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Describe Your Poster</label>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g., Diwali sale poster with 50% off..."
                  className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm resize-none"
                  rows={3}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">{aiPrompt.length}/500 characters</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAIModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-300 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAIGeneration}
                  disabled={!aiPrompt.trim() || !selectedFestival || isGenerating}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-2.5 rounded-xl font-medium hover:shadow-lg transition-all text-sm disabled:opacity-50"
                >
                  {isGenerating ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>

              {/* Tips */}
              <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                <p className="text-xs text-blue-800">Be specific about colors, style, and purpose for best results!</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <CreatePageContent />
    </Suspense>
  );
}
