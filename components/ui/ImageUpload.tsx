'use client';

import { useState, useRef, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';
import Image from 'next/image';
import { getImageSrc } from '@/lib/getImageSrc';
import Button from './Button';
import Spinner from './Spinner';

interface ImageUploadProps {
  onChange: (files: File[]) => void;
  maxFiles?: number;
  existingImages?: string[];
  onRemoveExisting?: (url: string) => void;
}

export default function ImageUpload({
  onChange,
  maxFiles = 5,
  existingImages = [],
  onRemoveExisting
}: ImageUploadProps) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIsProcessing(true);
    const selectedFiles = Array.from(event.target.files || []);
    const totalFiles = files.length + selectedFiles.length;
    
    if (totalFiles > maxFiles) {
      const { push } = useToast();
      push({ type: 'error', message: `You can only upload up to ${maxFiles} images` });
      setIsProcessing(false);
      return;
    }

    // Create preview URLs
    const newPreviews = selectedFiles.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
    
    // Update files
    const newFiles = [...files, ...selectedFiles];
    setFiles(newFiles);
    onChange(newFiles);
    setIsProcessing(false);
  };

  const removeFile = (index: number) => {
    // Clean up preview URL
    URL.revokeObjectURL(previews[index]);
    
    // Remove file and preview
    const newFiles = files.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    
    setFiles(newFiles);
    setPreviews(newPreviews);
    onChange(newFiles);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {/* Existing Images */}
        {existingImages.map((url, index) => {
          const src = getImageSrc(url);
          const useUnoptimized = src.startsWith('data:') || src.startsWith('blob:');
          return (
            <div key={`existing-${index}`} className="relative aspect-square">
              <Image
                src={src}
                alt={`Room image ${index + 1}`}
                fill
                className="rounded-lg object-cover"
                {...(useUnoptimized ? { unoptimized: true, loader: () => src } : {})}
              />
              {onRemoveExisting && (
                <button
                  type="button"
                  onClick={() => onRemoveExisting(url)}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
          );
        })}

        {/* New Image Previews */}
        {previews.map((preview, index) => (
          <div key={`preview-${index}`} className="relative aspect-square">
            <Image
              src={preview}
              alt={`Preview ${index + 1}`}
              fill
              className="rounded-lg object-cover"
              unoptimized
              loader={() => preview}
            />
            <button
                type="button"
                onClick={() => removeFile(index)}
              className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        ))}

        {/* Upload Button */}
        {(files.length + existingImages.length) < maxFiles && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className={`aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center hover:border-gold focus:outline-none focus:ring-2 focus:ring-gold ${isProcessing ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              {isProcessing ? (
                <Spinner size="sm" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                </svg>
              )}
            </button>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
        accept="image/*"
        multiple={true}
      />
      
      <p className="text-sm text-gray-500">
        Upload up to {maxFiles} images. Supported formats: JPG, PNG, WebP
      </p>
    </div>
  );
}