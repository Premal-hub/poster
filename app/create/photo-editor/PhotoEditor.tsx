"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Layer {
  id: number;
  type: string;
  text?: string;
  fontSize: number;
  color: string;
  fontFamily?: string;
  content?: string;
  x: number;
  y: number;
  size?: number;
}

interface Sticker {
  id: string;
  emoji: string;
  name: string;
}

interface Frame {
  id: string;
  name: string;
  color: string;
}

export default function PhotoEditor() {
  const [screen, setScreen] = useState<'upload' | 'camera' | 'editor'>('upload');
  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<number | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [textLayers, setTextLayers] = useState<Layer[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [newText, setNewText] = useState('Your Text');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['filters', 'frames', 'add']));
  const [isSaving, setIsSaving] = useState(false);
  const [saveFormat, setSaveFormat] = useState('png');
  const [showSaveModal, setShowSaveModal] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const stickers: Sticker[] = [
    { id: 'diya', emoji: '🪔', name: 'Diya' },
    { id: 'fireworks', emoji: '🎆', name: 'Fireworks' },
    { id: 'party', emoji: '🎉', name: 'Party' },
    { id: 'gift', emoji: '🎁', name: 'Gift' },
    { id: 'cake', emoji: '🎂', name: 'Cake' },
    { id: 'balloon', emoji: '🎈', name: 'Balloon' },
    { id: 'star', emoji: '⭐', name: 'Star' },
    { id: 'heart', emoji: '❤️', name: 'Heart' },
    { id: 'sparkles', emoji: '✨', name: 'Sparkles' },
    { id: 'crown', emoji: '👑', name: 'Crown' },
    { id: 'flower', emoji: '🌺', name: 'Flower' },
    { id: 'moon', emoji: '🌙', name: 'Moon' }
  ];

  const frames: Frame[] = [
    { id: 'none', name: 'None', color: 'border-gray-300' },
    { id: 'golden', name: 'Golden', color: 'border-yellow-400' },
    { id: 'holi', name: 'Holi', color: 'border-pink-400' },
    { id: 'christmas', name: 'Xmas', color: 'border-red-400' },
    { id: 'newyear', name: 'New Year', color: 'border-purple-400' },
    { id: 'eid', name: 'Eid', color: 'border-green-400' }
  ];
  const [selectedFrame, setSelectedFrame] = useState('none');

  // Toggle section function
  const toggleSection = (sectionId: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  useEffect(() => {
    if (cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  useEffect(() => {
    return () => {
      if (cameraStream) cameraStream.getTracks().forEach(track => track.stop());
    };
  }, [cameraStream]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setCameraStream(stream);
      setScreen('camera');
    } catch {
      alert('Camera permission needed');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  const takePhoto = () => {
    if (videoRef.current && cameraStream) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        setUploadedImage(canvas.toDataURL('image/jpeg'));
        stopCamera();
        setScreen('editor');
      }
    }
  };

  const pickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setUploadedImage(ev.target?.result as string);
        setScreen('editor');
      };
      reader.readAsDataURL(file);
    }
  };

  const addText = () => {
    setShowTextInput(true);
  };

  const confirmAddText = () => {
    const layer: Layer = {
      id: Date.now(),
      type: 'text',
      text: newText,
      fontSize: 24,
      color: '#ffffff',
      fontFamily: 'Inter',
      x: 50,
      y: 50
    };
    setTextLayers(prev => [...prev, layer]);
    setSelectedLayerId(layer.id);
    setShowTextInput(false);
    setNewText('Your Text');
  };

  const addSticker = (emoji: string) => {
    const layer: Layer = {
      id: Date.now(),
      type: 'sticker',
      content: emoji,
      fontSize: 24,
      color: '#000000',
      x: 50,
      y: 50,
      size: 40
    };
    setTextLayers(prev => [...prev, layer]);
    setSelectedLayerId(layer.id);
  };

  const deleteLayer = (id: number) => {
    setTextLayers(prev => prev.filter(l => l.id !== id));
    setSelectedLayerId(null);
  };

  const deleteSelected = () => {
    if (selectedLayerId !== null) {
      deleteLayer(selectedLayerId);
    }
  };

  // Save functionality
  const handleSave = () => {
    setShowSaveModal(true);
  };

  const downloadImage = async (format: string) => {
    if (!canvasRef.current || !uploadedImage) return;
    
    setIsSaving(true);
    try {
      // Create a canvas to render the final image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Get the actual image dimensions
      const img = new Image();
      img.src = uploadedImage;
      await new Promise(resolve => img.onload = resolve);
      
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw background
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the uploaded image with filters
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';

      // Draw text layers
      const scaleX = canvas.width / (canvasRef.current?.offsetWidth || 1);
      const scaleY = canvas.height / (canvasRef.current?.offsetHeight || 1);

      for (const layer of textLayers) {
        const x = (layer.x / 100) * canvas.width;
        const y = (layer.y / 100) * canvas.height;

        if (layer.type === 'sticker') {
          ctx.font = `${layer.size || 40}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(layer.content || '', x, y);
        } else {
          ctx.font = `bold ${layer.fontSize * Math.min(scaleX, scaleY)}px Inter`;
          ctx.fillStyle = layer.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          // Add shadow
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetX = 4;
          ctx.shadowOffsetY = 4;
          
          ctx.fillText(layer.text || '', x, y);
          
          // Reset shadow
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        }
      }

      // Draw frame if selected
      if (selectedFrame !== 'none') {
        const frameWidth = 48; // 12px * 4 for high res
        const gradient = ctx.createLinearGradient(0, 0, frameWidth, frameWidth);
        
        switch (selectedFrame) {
          case 'golden':
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#FFA500');
            break;
          case 'holi':
            gradient.addColorStop(0, '#FF69B4');
            gradient.addColorStop(1, '#9370DB');
            break;
          case 'christmas':
            gradient.addColorStop(0, '#DC143C');
            gradient.addColorStop(1, '#228B22');
            break;
          case 'newyear':
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#9400D3');
            break;
          case 'eid':
            gradient.addColorStop(0, '#228B22');
            gradient.addColorStop(1, '#00CED1');
            break;
        }

        ctx.strokeStyle = gradient;
        ctx.lineWidth = frameWidth;
        ctx.strokeRect(frameWidth / 2, frameWidth / 2, canvas.width - frameWidth, canvas.height - frameWidth);
      }

      // Download the image
      const mimeType = format === 'jpg' ? 'image/jpeg' : `image/${format}`;
      const dataUrl = canvas.toDataURL(mimeType, 0.95);
      
      const link = document.createElement('a');
      link.download = `photo-editor-${Date.now()}.${format}`;
      link.href = dataUrl;
      link.click();

      setShowSaveModal(false);
      alert('Photo saved successfully!');
    } catch (error) {
      console.error('Save failed:', error);
      alert('Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Share functionality
  const handleShare = async (platform: string) => {
    if (!canvasRef.current || !uploadedImage) {
      alert('No image to share');
      return;
    }

    try {
      // Create a canvas to render the final image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.src = uploadedImage;
      await new Promise(resolve => img.onload = resolve);
      
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw background
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the uploaded image with filters
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';

      // Draw text layers
      const scaleX = canvas.width / (canvasRef.current?.offsetWidth || 1);
      const scaleY = canvas.height / (canvasRef.current?.offsetHeight || 1);

      for (const layer of textLayers) {
        const x = (layer.x / 100) * canvas.width;
        const y = (layer.y / 100) * canvas.height;

        if (layer.type === 'sticker') {
          ctx.font = `${layer.size || 40}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(layer.content || '', x, y);
        } else {
          ctx.font = `bold ${layer.fontSize * Math.min(scaleX, scaleY)}px Inter`;
          ctx.fillStyle = layer.color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetX = 4;
          ctx.shadowOffsetY = 4;
          
          ctx.fillText(layer.text || '', x, y);
          
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        }
      }

      // Draw frame if selected
      if (selectedFrame !== 'none') {
        const frameWidth = 48;
        const gradient = ctx.createLinearGradient(0, 0, frameWidth, frameWidth);
        
        switch (selectedFrame) {
          case 'golden':
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#FFA500');
            break;
          case 'holi':
            gradient.addColorStop(0, '#FF69B4');
            gradient.addColorStop(1, '#9370DB');
            break;
          case 'christmas':
            gradient.addColorStop(0, '#DC143C');
            gradient.addColorStop(1, '#228B22');
            break;
          case 'newyear':
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#9400D3');
            break;
          case 'eid':
            gradient.addColorStop(0, '#228B22');
            gradient.addColorStop(1, '#00CED1');
            break;
        }

        ctx.strokeStyle = gradient;
        ctx.lineWidth = frameWidth;
        ctx.strokeRect(frameWidth / 2, frameWidth / 2, canvas.width - frameWidth, canvas.height - frameWidth);
      }

      const dataUrl = canvas.toDataURL('image/png');

      switch (platform) {
        case 'whatsapp':
          const whatsappUrl = `https://wa.me/?text=${encodeURIComponent('Check out my edited photo!')}&picture=${encodeURIComponent(dataUrl)}`;
          window.open(whatsappUrl, '_blank');
          break;
        case 'instagram':
          // Instagram doesn't support direct URL sharing, offer to download
          const link = document.createElement('a');
          link.download = 'instagram-share.png';
          link.href = dataUrl;
          link.click();
          alert('Image downloaded! You can now upload it to Instagram.');
          break;
        case 'facebook':
          window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(dataUrl)}`, '_blank');
          break;
        case 'twitter':
          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent('Check out my edited photo!')}&url=${encodeURIComponent(dataUrl)}`, '_blank');
          break;
        case 'download':
          const downloadLink = document.createElement('a');
          downloadLink.download = `shared-photo-${Date.now()}.png`;
          downloadLink.href = dataUrl;
          downloadLink.click();
          break;
      }

      setShowShare(false);
    } catch (error) {
      console.error('Share failed:', error);
      alert('Failed to share. Please try downloading the image instead.');
    }
  };

  const getFrameStyle = () => {
    switch(selectedFrame) {
      case 'golden': return { border: '12px solid', borderImage: 'linear-gradient(135deg, #FFD700, #FFA500) 1' };
      case 'holi': return { border: '12px solid', borderImage: 'linear-gradient(135deg, #FF69B4, #9370DB) 1' };
      case 'christmas': return { border: '12px solid', borderImage: 'linear-gradient(135deg, #DC143C, #228B22) 1' };
      case 'newyear': return { border: '12px solid', borderImage: 'linear-gradient(135deg, #FFD700, #9400D3) 1' };
      case 'eid': return { border: '12px solid', borderImage: 'linear-gradient(135deg, #228B22, #00CED1) 1' };
      default: return {};
    }
  };

  const getCanvasSize = () => {
    if (typeof window === 'undefined') return { w: 280, h: 373 };
    const w = window.innerWidth;
    const h = window.innerHeight;
    const toolbar = 200;
    const header = 60;
    const available = h - toolbar - header - 40;
    const maxWidth = Math.min(w - 24, available * 0.75);
    return { w: maxWidth, h: available - 20 };
  };

  const size = getCanvasSize();

  // Camera Screen
  if (screen === 'camera') {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col">
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
        
        <div className="relative z-10 flex-1">
          <button onClick={() => { stopCamera(); setScreen('upload'); }} className="absolute top-4 left-4 w-12 h-12 bg-black/40 rounded-full flex items-center justify-center text-white">
            <i className="ri-close-line text-2xl"></i>
          </button>
          <button className="absolute top-4 right-4 w-12 h-12 bg-black/40 rounded-full flex items-center justify-center text-white">
            <i className="ri-flashlight-line text-2xl"></i>
          </button>
        </div>
        
        <div className="relative z-10 bg-gradient-to-t from-black/90 to-transparent p-6">
          <div className="flex justify-center gap-2 mb-4">
            {frames.map(f => (
              <button key={f.id} onClick={() => setSelectedFrame(f.id)} className={`px-3 py-1.5 rounded-full text-white text-sm bg-black/40 ${selectedFrame === f.id ? 'ring-2 ring-white' : ''}`}>{f.name}</button>
            ))}
          </div>
          <div className="flex justify-center items-center gap-8">
            <button onClick={() => { stopCamera(); setScreen('upload'); }} className="w-12 h-12 rounded-full border-2 border-white/40 flex items-center justify-center text-white/60"><i className="ri-image-line text-xl"></i></button>
            <button onClick={takePhoto} className="w-20 h-20 rounded-full bg-white border-4 border-white/30 shadow-lg flex items-center justify-center"><div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500"></div></button>
            <button className="w-12 h-12 rounded-full border-2 border-white/40 flex items-center justify-center text-white/60"><i className="ri-camera-switch-line text-xl"></i></button>
          </div>
        </div>
      </div>
    );
  }

  // Upload Screen
  if (screen === 'upload') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="bg-white shadow-sm px-4 py-3">
          <div className="flex items-center justify-between">
            <button onClick={() => router.back()} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"><i className="ri-arrow-left-line text-xl text-gray-700"></i></button>
            <h1 className="text-lg font-bold text-gray-900">Photo Editor</h1>
            <div className="w-10"></div>
          </div>
        </div>
        <div className="px-4 py-12">
          <div className="text-center">
            <div className="w-28 h-28 bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-lg"><i className="ri-camera-line text-5xl text-purple-500"></i></div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Beautiful Photos</h2>
            <p className="text-gray-600 mb-8">Take a photo or choose from gallery</p>
            <div className="space-y-3 max-w-xs mx-auto">
              <button onClick={() => fileInputRef.current?.click()} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all"><i className="ri-image-line mr-2"></i>Choose Photo</button>
              <button onClick={startCamera} className="w-full bg-white text-purple-700 py-4 rounded-2xl font-bold border-2 border-purple-200 hover:border-purple-300 transition-all"><i className="ri-camera-line mr-2"></i>Take Photo</button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={pickImage} className="hidden" />
          </div>
        </div>
      </div>
    );
  }

  // Editor Screen - NEW LAYOUT with Right Sidebar
  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => { setUploadedImage(''); setTextLayers([]); setScreen('upload'); }} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white">
            <i className="ri-arrow-left-line text-xl"></i>
          </button>
          <span className="text-white font-semibold hidden sm:block">Edit Photo</span>
        </div>
        
        {/* Mobile sidebar toggle */}
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white lg:hidden"
        >
          <i className={`ri-menu-${sidebarOpen ? 'close' : 'line'} text-xl`}></i>
        </button>
        
        <div className="flex gap-2">
          <button onClick={() => setShowShare(true)} className="px-4 py-2 bg-white/20 rounded-full text-white text-sm hidden sm:block">Share</button>
          <button onClick={handleSave} className="px-4 py-2 bg-white text-purple-600 rounded-full text-sm font-medium">Save</button>
        </div>
      </div>

      {/* Main Content Area - Flex row for desktop */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Canvas Area - Takes remaining space */}
        <div className="flex-1 flex items-center justify-center p-4 bg-gray-800 overflow-auto">
          {/* Framed Canvas Container */}
          <div 
            ref={canvasRef} 
            className="relative bg-gray-900 rounded-xl shadow-2xl overflow-hidden cursor-move"
            style={{ 
              width: size.w, 
              height: size.h,
              borderRadius: '12px',
              boxShadow: selectedFrame !== 'none' ? '0 20px 50px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)'
            }}
          >
            {/* Frame overlay */}
            {selectedFrame !== 'none' && (
              <div 
                className={`absolute inset-0 border-8 pointer-events-none z-20 rounded-[8px]`}
                style={{ 
                  borderColor: selectedFrame === 'golden' ? '#fbbf24' :
                               selectedFrame === 'holi' ? '#f472b6' :
                               selectedFrame === 'christmas' ? '#f87171' :
                               selectedFrame === 'newyear' ? '#c084fc' :
                               selectedFrame === 'eid' ? '#4ade80' : 'transparent'
                }}
              />
            )}
            
            {/* Canvas Image and Layers */}
            <div 
              className="w-full h-full"
              onMouseMove={(e) => {
                if (isDragging && selectedLayerId !== null && canvasRef.current) {
                  const rect = canvasRef.current.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setTextLayers(prev => prev.map(l => l.id === selectedLayerId ? { ...l, x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) } : l));
                }
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              {uploadedImage && (
                <img 
                  src={uploadedImage} 
                  alt="" 
                  className="w-full h-full object-cover"
                  style={{ filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)` }} 
                  draggable={false} 
                />
              )}
              {textLayers.map(layer => (
                <div 
                  key={layer.id} 
                  className={`absolute cursor-move select-none transform -translate-x-1/2 -translate-y-1/2 transition-transform ${
                    selectedLayerId === layer.id ? 'z-50' : 'z-10'
                  }`}
                  style={{ 
                    left: `${layer.x}%`, 
                    top: `${layer.y}%`,
                    zIndex: selectedLayerId === layer.id ? 100 : 10
                  }}
                  onMouseDown={(e) => { 
                    e.stopPropagation(); 
                    setSelectedLayerId(layer.id); 
                    setIsDragging(true); 
                  }}
                >
                  {layer.type === 'sticker' ? (
                    <span 
                      style={{ 
                        fontSize: layer.size,
                        filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))'
                      }}
                    >
                      {layer.content}
                    </span>
                  ) : (
                    <span 
                      style={{ 
                        fontSize: layer.fontSize, 
                        color: layer.color, 
                        fontWeight: 'bold', 
                        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {layer.text}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Editor Tools */}
        <div className={`
          fixed lg:relative
          right-0 top-0 bottom-0
          bg-gray-900 border-l border-gray-700
          flex flex-col
          transition-all duration-300 ease-in-out
          z-40
          ${sidebarOpen ? 'w-72 translate-x-0' : 'w-72 translate-x-full lg:translate-x-0 lg:w-16'}
        `}>
          {/* Sidebar Header */}
          <div className="p-3 border-b border-gray-700 flex items-center justify-between">
            <div className={`flex items-center gap-3 ${sidebarOpen ? '' : 'lg:hidden'}`}>
              <i className="ri-tools-line text-purple-400 text-lg"></i>
              <span className="text-sm font-bold text-white">Editor Tools</span>
            </div>
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400"
            >
              <i className={`ri-arrow-${sidebarOpen ? 'right' : 'left'}-s-line text-lg`}></i>
            </button>
          </div>

          {/* Tools Container - Scrollable */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            
            {/* Section 1: Filters & Adjustments */}
            <div className="rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('filters')}
                className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="ri-contrast-line text-lg text-purple-400"></i>
                  <span className="text-sm font-medium text-white">Filters</span>
                </div>
                <i className={`ri-arrow-${openSections.has('filters') ? 'down' : 'up'}-s-line text-gray-400`}></i>
              </button>
              {openSections.has('filters') && (
                <div className="p-3 bg-gray-800/50 space-y-3">
                  {/* Preset Filters */}
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {[
                      { n: 'Original', b: 100, c: 100, s: 100 },
                      { n: 'Vintage', b: 90, c: 120, s: 80 },
                      { n: 'Cool', b: 100, c: 100, s: 150 },
                      { n: 'Warm', b: 110, c: 100, s: 130 },
                      { n: 'B&W', b: 100, c: 120, s: 0 }
                    ].map(f => (
                      <button 
                        key={f.n} 
                        onClick={() => { setBrightness(f.b); setContrast(f.c); setSaturation(f.s); }}
                        className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          brightness === f.b && contrast === f.c && saturation === f.s
                            ? 'bg-purple-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {f.n}
                      </button>
                    ))}
                  </div>
                  
                  {/* Adjustment Sliders */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-gray-400">Brightness</label>
                        <span className="text-xs text-gray-500">{brightness}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="150" 
                        value={brightness} 
                        onChange={(e) => setBrightness(Number(e.target.value))} 
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-gray-400">Contrast</label>
                        <span className="text-xs text-gray-500">{contrast}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="150" 
                        value={contrast} 
                        onChange={(e) => setContrast(Number(e.target.value))} 
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-gray-400">Saturation</label>
                        <span className="text-xs text-gray-500">{saturation}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="200" 
                        value={saturation} 
                        onChange={(e) => setSaturation(Number(e.target.value))} 
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 2: Frames */}
            <div className="rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('frames')}
                className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="ri-image-line text-lg text-purple-400"></i>
                  <span className="text-sm font-medium text-white">Frames</span>
                </div>
                <i className={`ri-arrow-${openSections.has('frames') ? 'down' : 'up'}-s-line text-gray-400`}></i>
              </button>
              {openSections.has('frames') && (
                <div className="p-3 bg-gray-800/50">
                  <div className="grid grid-cols-3 gap-2">
                    {frames.map(f => (
                      <button
                        key={f.id}
                        onClick={() => setSelectedFrame(f.id)}
                        className={`p-3 rounded-lg text-xs font-medium transition-all ${
                          selectedFrame === f.id 
                            ? 'bg-purple-500 text-white' 
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Add Elements */}
            <div className="rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('add')}
                className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="ri-add-circle-line text-lg text-purple-400"></i>
                  <span className="text-sm font-medium text-white">Add Elements</span>
                  {textLayers.length > 0 && <span className="text-xs bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full">{textLayers.length}</span>}
                </div>
                <i className={`ri-arrow-${openSections.has('add') ? 'down' : 'up'}-s-line text-gray-400`}></i>
              </button>
              {openSections.has('add') && (
                <div className="p-3 bg-gray-800/50 space-y-4">
                  {/* Add Text Button */}
                  <button 
                    onClick={addText}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="ri-text"></i>
                    Add Text
                  </button>
                  
                  {/* Stickers Grid */}
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">Stickers</label>
                    <div className="grid grid-cols-4 gap-2">
                      {stickers.map(s => (
                        <button
                          key={s.id}
                          onClick={() => addSticker(s.emoji)}
                          className="py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xl transition-all hover:scale-110"
                          title={s.name}
                        >
                          {s.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Layers */}
            <div className="rounded-lg overflow-hidden">
              <button
                onClick={() => toggleSection('layers')}
                className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="ri-layers-line text-lg text-purple-400"></i>
                  <span className="text-sm font-medium text-white">Layers</span>
                  <span className="text-xs bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full">{textLayers.length}</span>
                </div>
                <i className={`ri-arrow-${openSections.has('layers') ? 'down' : 'up'}-s-line text-gray-400`}></i>
              </button>
              {openSections.has('layers') && (
                <div className="p-3 bg-gray-800/50">
                  {textLayers.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No elements added yet</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {textLayers.map((l, i) => (
                        <div 
                          key={l.id}
                          onClick={() => setSelectedLayerId(l.id)}
                          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                            selectedLayerId === l.id 
                              ? 'bg-purple-900/50 border border-purple-500/30' 
                              : 'bg-gray-700 hover:bg-gray-600'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm flex-shrink-0">
                              {l.type === 'sticker' ? l.content : '📝'}
                            </span>
                            <span className="text-xs text-gray-300 truncate">
                              {l.type === 'sticker' ? 'Sticker' : l.text}
                            </span>
                          </div>
                          <button
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              deleteLayer(l.id); 
                            }}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {selectedLayerId !== null && textLayers.length > 0 && (
                    <button
                      onClick={deleteSelected}
                      className="w-full mt-3 bg-red-500/20 text-red-400 hover:bg-red-500/30 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Delete Selected
                    </button>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 lg:hidden z-30"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
      </div>

      {/* Text Input Modal */}
      {showTextInput && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowTextInput(false)}>
          <div className="bg-gray-800 rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-4">Add Text</h3>
            <input 
              type="text" 
              value={newText} 
              onChange={(e) => setNewText(e.target.value)} 
              className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white text-lg mb-4 border border-gray-600 focus:border-purple-500 focus:outline-none"
              placeholder="Enter your text"
            />
            <div className="mb-4">
              <label className="text-sm text-gray-400 mb-2 block">Color</label>
              <div className="flex gap-2 flex-wrap">
                {['#ffffff', '#000000', '#ff4757', '#2ed573', '#3742fa', '#ffa502', '#ff69b4', '#9400D3'].map(c => (
                  <button
                    key={c}
                    onClick={() => setNewText(prev => prev)}
                    className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110"
                    style={{ backgroundColor: c, borderColor: c === '#ffffff' || c === '#000000' ? '#444' : 'transparent' }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowTextInput(false)}
                className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-medium hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmAddText}
                className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-500 transition-colors"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShare && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowShare(false)}>
          <div className="bg-gray-800 rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-4 text-center">Share Photo</h3>
            <div className="grid grid-cols-5 gap-3 mb-4">
              {[
                { name: 'WhatsApp', color: 'bg-green-500', icon: 'whatsapp' },
                { name: 'Instagram', color: 'bg-purple-500', icon: 'instagram' },
                { name: 'Facebook', color: 'bg-blue-600', icon: 'facebook' },
                { name: 'Twitter', color: 'bg-sky-500', icon: 'twitter' },
                { name: 'Download', color: 'bg-indigo-500', icon: 'download' }
              ].map(item => (
                <button
                  key={item.name}
                  onClick={() => handleShare(item.icon)}
                  className="flex flex-col items-center p-3 rounded-xl hover:bg-gray-700 transition-colors"
                >
                  <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center mb-2`}>
                    <i className={`ri-${item.icon}-line text-white text-xl`}></i>
                  </div>
                  <span className="text-xs text-gray-400">{item.name}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowShare(false)}
              className="w-full py-3 bg-gray-700 text-white rounded-xl font-medium hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowSaveModal(false)}>
          <div className="bg-gray-800 rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-white mb-4 text-center">Save Photo</h3>
            <p className="text-gray-400 text-sm text-center mb-4">Choose a format to save your edited photo</p>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { format: 'png', name: 'PNG', desc: 'Best quality', icon: 'image-2' },
                { format: 'jpg', name: 'JPG', desc: 'Smaller file', icon: 'image' },
                { format: 'webp', name: 'WebP', desc: 'Modern format', icon: 'image' },
                { format: 'jpeg', name: 'JPEG', desc: 'Compressed', icon: 'image' }
              ].map(item => (
                <button
                  key={item.format}
                  onClick={() => downloadImage(item.format)}
                  disabled={isSaving}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    saveFormat === item.format
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-gray-600 hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-center mb-2">
                    <i className={`ri-${item.icon}-line text-2xl text-purple-400`}></i>
                  </div>
                  <p className="font-medium text-white">{item.name}</p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </button>
              ))}
            </div>

            {isSaving && (
              <div className="flex items-center justify-center py-4">
                <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-3 text-white">Saving...</span>
              </div>
            )}

            <button
              onClick={() => setShowSaveModal(false)}
              className="w-full py-3 bg-gray-700 text-white rounded-xl font-medium hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
