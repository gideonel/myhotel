"use client";
import Image from "next/image";
import { getImageSrc } from '@/lib/getImageSrc';

interface RoomGalleryProps {
  images: string[];
}

export default function RoomGallery({ images }: RoomGalleryProps) {
  if (!images || images.length === 0)
    return (
      <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
        No Images Available
      </div>
    );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {images.map((rawSrc, index) => {
        const src = getImageSrc(rawSrc);
        const useUnoptimized = src.startsWith('data:') || src.startsWith('blob:');
        return (
          <div key={index} className="relative w-full h-56 rounded-lg overflow-hidden">
            <Image
              src={src}
              alt={`Room image ${index + 1}`}
              fill
              className="object-cover"
              {...(useUnoptimized ? { unoptimized: true, loader: () => src } : {})}
            />
          </div>
        );
      })}
    </div>
  );
}
