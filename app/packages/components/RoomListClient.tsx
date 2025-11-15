"use client";

import React, { useEffect, useState, useRef } from 'react';
import RoomCard from '@/components/ui/RoomCard';
import { getImageSrc } from '@/lib/getImageSrc';
import Spinner from '@/components/ui/Spinner';

export default function RoomListClient() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<number | null>(null);

  const fetchRooms = async () => {
    try {
      setError(null);
      const res = await fetch('/api/rooms');
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Failed to fetch rooms');
      // Normalize image URLs using getImageSrc so frontend uses the same logic as admin views
      const normalized = (json.rooms || []).map((r: any) => ({
        ...r,
        images: (r.images || []).map((img: string) => getImageSrc(img)),
      }));
      setRooms(normalized);
    } catch (err: any) {
      console.error('Failed to fetch rooms', err);
      setError(err?.message || 'Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
    pollRef.current = window.setInterval(fetchRooms, 30000);
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {rooms.map((room) => (
        <RoomCard
          key={room._id}
          id={room._id}
          title={room.title || room.type}
          description={room.description}
          price={room.price}
          images={room.images || []}
          amenities={room.amenities || []}
        />
      ))}

      {rooms.length === 0 && (
        <p className="text-center text-gray-600 py-12">No rooms available at this time.</p>
      )}
    </div>
  );
}
