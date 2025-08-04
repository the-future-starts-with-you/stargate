// src/components/Sharing/SocialShare.jsx
import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import { Share2, Download, Copy, X } from 'lucide-react';

const SocialShare = ({ 
  children, 
  filename = 'astroai-share', 
  title = 'Můj horoskop z AstroAI',
  disabled = false 
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [error, setError] = useState('');

  const generateImage = async () => {
    try {
      setIsGenerating(true);
      setError('');

      // Find the shareable content element
      const element = document.getElementById('shareable-content');
      if (!element) {
        throw new Error('Shareable content not found');
      }

      // Generate image
      const dataUrl = await toPng(element, {
        quality: 0.95,
        width: 1080,
        height: 1920,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        },
        pixelRatio: 2,
      });

      setGeneratedImage(dataUrl);
      
      // Try native sharing first (mobile)
      if (navigator.share) {
        try {
          // Convert data URL to blob
          const response = await fetch(dataUrl);
          const blob = await response.blob();
          
          const file = new File([blob], `${filename}.png`, { type: 'image/png' });
          
          await navigator.share({
            title,
            files: [file],
          });
          
          return; // Success with native sharing
        } catch (shareError) {
          // Fall back to modal if native sharing fails
          console.log('Native sharing failed, showing modal');
        }
      }
      
      // Show modal for desktop or if native sharing failed
      setShowModal(true);

    } catch (err) {
      console.error('Error generating image:', err);
      setError('Nastala chyba při vytváření obrázku');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;

    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = generatedImage;
    link.click();
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      // Show success feedback
      const button = document.getElementById('copy-button');
      if (button) {
        const originalText = button.textContent;
        button.textContent = 'Zkopírováno!';
        setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setGeneratedImage(null);
    setError('');
  };

  return (
    <>
      {/* Share Button */}
      <button
        onClick={generateImage}
        disabled={disabled || isGenerating}
        className="flex items-center space-x-2 bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        <span>{isGenerating ? 'Vytvářím...' : 'Sdílet'}</span>
      </button>

      {/* Error Message */}
      {error && (
        <div className="mt-2 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Shareable Content (hidden) */}
      <div id="shareable-content" className="fixed -left-[9999px] top-0 pointer-events-none">
        {children}
      </div>

      {/* Share Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Sdílet horoskop
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {generatedImage && (
                <>
                  {/* Image Preview */}
                  <div className="mb-6">
                    <img
                      src={generatedImage}
                      alt="Sdílený horoskop"
                      className="w-full h-auto rounded-lg border"
                      style={{ maxHeight: '300px', objectFit: 'contain' }}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <button
                      onClick={downloadImage}
                      className="w-full flex items-center justify-center space-x-2 bg-primary-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-primary-700"
                    >
                      <Download className="w-5 h-5" />
                      <span>Stáhnout obrázek</span>
                    </button>

                    <button
                      id="copy-button"
                      onClick={copyToClipboard}
                      className="w-full flex items-center justify-center space-x-2 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50"
                    >
                      <Copy className="w-5 h-5" />
                      <span>Zkopírovat odkaz</span>
                    </button>
                  </div>

                  <p className="text-xs text-gray-500 text-center mt-4">
                    Obrázek můžete sdílet na sociálních sítích nebo poslat přátelům
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SocialShare;