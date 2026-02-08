"use client";

import { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';

interface QRCodeGeneratorProps {
  onGenerate: (data: {
    data: string;
    color: string;
    backgroundColor: string;
    errorCorrection: string;
    logo?: string;
  }) => void;
  onCancel: () => void;
  initialData?: {
    data: string;
    color: string;
    backgroundColor: string;
    errorCorrection: string;
    logo?: string;
  };
}

export default function QRCodeGenerator({
  onGenerate,
  onCancel,
  initialData
}: QRCodeGeneratorProps) {
  const [data, setData] = useState(initialData?.data || 'https://example.com');
  const [color, setColor] = useState(initialData?.color || '#000000');
  const [backgroundColor, setBackgroundColor] = useState(initialData?.backgroundColor || '#FFFFFF');
  const [errorCorrection, setErrorCorrection] = useState(initialData?.errorCorrection || 'M');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string>(initialData?.logo || '');
  const [showLogoInput, setShowLogoInput] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate QR code preview
  const generatePreview = useCallback(async () => {
    if (!data || isGenerating) return;
    
    setIsGenerating(true);
    try {
      const options = {
        type: 'image/png' as const,
        width: 300,
        margin: 2,
        color: {
          dark: color,
          light: backgroundColor
        },
        errorCorrectionLevel: errorCorrection as 'L' | 'M' | 'Q' | 'H'
      };

if (logoUrl) {
        // Create QR with logo
        const canvas = document.createElement('canvas') as HTMLCanvasElement;
        const ctx = canvas.getContext('2d');
        
// Generate QR code as data URL
        const qrDataUrl = await (QRCode.toDataURL as any)(data, {
          type: 'image/png',
          width: 300,
          margin: 2,
          color: {
            dark: color,
            light: backgroundColor
          },
          errorCorrectionLevel: errorCorrection
        }) as string;
        
        const qrImage = new Image();
        qrImage.src = qrDataUrl;
        await new Promise<void>((resolve) => {
          qrImage.onload = () => resolve();
          qrImage.onerror = () => resolve();
        });
        
        canvas.width = qrImage.width;
        canvas.height = qrImage.height;
        
        // Draw QR code
        if (ctx) {
          ctx.drawImage(qrImage, 0, 0);
        }
        
        // Draw logo in center
        const logo = new Image();
        logo.crossOrigin = 'anonymous';
        logo.src = logoUrl;
        await new Promise<void>((resolve) => {
          logo.onload = () => resolve();
          logo.onerror = () => resolve();
        });
        
        const logoSize = qrImage.width * 0.2;
        const logoX = (qrImage.width - logoSize) / 2;
        const logoY = (qrImage.height - logoSize) / 2;
        
        // Draw white background for logo
        if (ctx) {
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
          
          // Draw logo
          ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
        }
        
        const result = canvas.toDataURL('image/png');
        setPreviewUrl(result);
      } else {
        const url = await (QRCode.toDataURL as any)(data, {
          type: 'image/png',
          width: 300,
          margin: 2,
          color: {
            dark: color,
            light: backgroundColor
          },
          errorCorrectionLevel: errorCorrection
        });
        setPreviewUrl(url);
      }
    } catch (error) {
      console.error('Failed to generate QR code:', error);
      setPreviewUrl('');
    } finally {
      setIsGenerating(false);
    }
  }, [data, color, backgroundColor, errorCorrection, logoUrl, isGenerating]);

  useEffect(() => {
    const timer = setTimeout(() => {
      generatePreview();
    }, 300);
    return () => clearTimeout(timer);
  }, [generatePreview]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddQRCode = () => {
    onGenerate({
      data,
      color,
      backgroundColor,
      errorCorrection,
      logo: logoUrl || undefined
    });
  };

  // Preset colors
  const presetColors = [
    '#000000', '#FFFFFF', '#FF6B6B', '#4ECDC4', '#45B7D1',
    '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#E74C3C', '#3498DB', '#2ECC71', '#9B59B6', '#34495E',
    '#1ABC9C', '#E67E22', '#BDC3C7', '#95A5A6', '#7F8C8D'
  ];

  return (
    <div className="bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-auto">
      {/* Header */}
      <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm p-4 border-b border-gray-700 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
            <i className="ri-qr-code-line text-xl text-purple-400"></i>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">QR Code Generator</h2>
            <p className="text-xs text-gray-400">Create customizable QR codes</p>
          </div>
        </div>
        <button
          onClick={onCancel}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-800 text-gray-400 transition-colors"
        >
          <i className="ri-close-line text-lg"></i>
        </button>
      </div>

      <div className="p-4 space-y-6">
        {/* QR Data Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">QR Code Content</label>
          <input
            type="text"
            value={data}
            onChange={(e) => setData(e.target.value)}
            placeholder="Enter URL or text"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
          <p className="text-xs text-gray-500">Enter a URL, text, or contact information</p>
        </div>

        {/* Preview */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-300">Preview</label>
          <div className="flex justify-center">
            <div className="relative bg-white rounded-xl p-4 shadow-lg">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="QR Code Preview"
                  className="w-48 h-48"
                />
              ) : isGenerating ? (
                <div className="w-48 h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                  <i className="ri-loader-4-line text-4xl text-gray-400 animate-spin"></i>
                </div>
              ) : (
                <div className="w-48 h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                  <i className="ri-qr-code-line text-4xl text-gray-400"></i>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Color Settings */}
        <div className="space-y-4">
          <label className="text-sm font-medium text-gray-300">Colors</label>
          
          {/* Foreground Color */}
          <div className="space-y-2">
            <label className="text-xs text-gray-400">Foreground Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-12 h-12 rounded-xl border-2 border-gray-700 cursor-pointer"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm uppercase"
              />
            </div>
            {/* Preset Colors */}
            <div className="flex flex-wrap gap-2 mt-2">
              {presetColors.slice(0, 10).map((presetColor) => (
                <button
                  key={presetColor}
                  onClick={() => setColor(presetColor)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    color === presetColor ? 'border-purple-500 scale-110' : 'border-gray-600 hover:border-gray-500'
                  }`}
                  style={{ backgroundColor: presetColor }}
                />
              ))}
            </div>
          </div>

          {/* Background Color */}
          <div className="space-y-2">
            <label className="text-xs text-gray-400">Background Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-12 h-12 rounded-xl border-2 border-gray-700 cursor-pointer"
              />
              <input
                type="text"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm uppercase"
              />
            </div>
            {/* Preset Colors */}
            <div className="flex flex-wrap gap-2 mt-2">
              {presetColors.slice(0, 10).map((presetColor) => (
                <button
                  key={presetColor}
                  onClick={() => setBackgroundColor(presetColor)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    backgroundColor === presetColor ? 'border-purple-500 scale-110' : 'border-gray-600 hover:border-gray-500'
                  }`}
                  style={{ backgroundColor: presetColor }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Error Correction */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Error Correction Level</label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { value: 'L', label: 'Low', desc: '7%' },
              { value: 'M', label: 'Medium', desc: '15%' },
              { value: 'Q', label: 'Quartile', desc: '25%' },
              { value: 'H', label: 'High', desc: '30%' }
            ].map((level) => (
              <button
                key={level.value}
                onClick={() => setErrorCorrection(level.value)}
                className={`p-3 rounded-xl border-2 transition-all ${
                  errorCorrection === level.value
                    ? 'border-purple-500 bg-purple-500/20'
                    : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                }`}
              >
                <div className="text-sm font-medium text-white">{level.label}</div>
                <div className="text-xs text-gray-400">{level.desc}</div>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500">Higher levels allow for more damage or logos</p>
        </div>

        {/* Logo */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Center Logo</label>
            <button
              onClick={() => setShowLogoInput(!showLogoInput)}
              className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              {showLogoInput ? 'Hide' : 'Add Logo'}
            </button>
          </div>
          
          {showLogoInput && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="flex-1 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <div className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-400 text-sm text-center hover:bg-gray-750 transition-colors">
                    <i className="ri-upload-cloud-line mr-2"></i>
                    Upload Logo
                  </div>
                </label>
                {logoUrl && (
                  <button
                    onClick={() => setLogoUrl('')}
                    className="p-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-400 hover:text-red-400 hover:border-red-500 transition-colors"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                )}
              </div>
              
              {logoUrl && (
                <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl">
                  <img
                    src={logoUrl}
                    alt="Logo Preview"
                    className="w-12 h-12 object-contain bg-white rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="text-sm text-white">Logo added</div>
                    <div className="text-xs text-gray-400">Will appear in center of QR code</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Templates */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-300">Quick Templates</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { name: 'Website', data: 'https://example.com', color: '#000000', bg: '#FFFFFF' },
              { name: 'WiFi', data: 'WIFI:S:MyNetwork;T:WPA;P:password;;', color: '#1a1a2e', bg: '#f0f0f0' },
              { name: 'Contact', data: 'BEGIN:VCARD\nVERSION:3.0\nN:Doe;John\nTEL:555-0123\nEMAIL:john@example.com\nEND:VCARD', color: '#2d3436', bg: '#dfe6e9' }
            ].map((template) => (
              <button
                key={template.name}
                onClick={() => {
                  setData(template.data);
                  setColor(template.color);
                  setBackgroundColor(template.bg);
                }}
                className="p-3 bg-gray-800 border border-gray-700 rounded-xl hover:border-purple-500 transition-all"
              >
                <i className="ri-layout-grid-line text-purple-400 mb-1"></i>
                <div className="text-xs text-gray-300">{template.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-gray-900/95 backdrop-blur-sm p-4 border-t border-gray-700">
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-300 font-medium hover:bg-gray-750 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAddQRCode}
            className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl text-white font-medium transition-colors flex items-center justify-center gap-2"
          >
            <i className="ri-add-line"></i>
            Add QR Code
          </button>
        </div>
      </div>
    </div>
  );
}
