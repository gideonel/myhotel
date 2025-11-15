"use client";

import React, { useEffect, useState, useRef } from 'react';
import RoomCard from '@/components/ui/RoomCard';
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
      setRooms(json.rooms || []);
    } catch (err: any) {
      console.error('Failed to fetch rooms', err);
      setError(err?.message || 'Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
    // poll every 30s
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
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {rooms.map((room) => (
        <RoomCard
          key={room._id}
          id={room._id}
          title={room.type}
          description={room.description}
          price={room.price}
          images={room.images || []}
          amenities={room.amenities}
        />
      ))}

      {rooms.length === 0 && (
        <div className="col-span-full text-center py-12">
          <h3 className="text-xl text-gray-600">
            No rooms available for the selected criteria.
          </h3>
        </div>
      )}
    </div>
  );
}
