'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Room {
  _id: string;
  name?: string;
  type: string;
  price: number;
  amenities?: string[];
  images?: string[];
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);

      const params: any = {};
      searchParams.forEach((value, key) => {
        if (key === 'amenities') {
          if (!params.amenities) params.amenities = [];
          params.amenities.push(value);
        } else {
          params[key] = value;
        }
      });

      // Send POST to app router route
      const res = await fetch('/api/searchRooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });

      const data = await res.json();
      setRooms(Array.isArray(data) ? data : []);
      setLoading(false);
    };

    fetchRooms();
  }, [searchParams]);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Search Results</h1>

      {loading && <p>Loading rooms...</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {rooms.map(room => (
          <div key={room._id} className="border p-4 rounded-md shadow flex flex-col">
            <div className="w-full h-44 relative mb-4 rounded overflow-hidden bg-gray-100">
              {room.images && room.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={room.images[0]} alt={room.type} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200" />
              )}
            </div>

            <div className="flex-1">
              <h2 className="font-semibold text-lg mb-2">{room.name || room.type}</h2>
              <p className="text-sm text-gray-600 mb-2">Type: {room.type}</p>
              <p className="text-sm text-gray-600 mb-4">Price: ${room.price}</p>
              <p className="text-sm text-gray-600 mb-4">{room.amenities ? room.amenities.join(', ') : ''}</p>
            </div>

            <div className="mt-2">
              <Link href={`/rooms/${room._id}`} className="inline-block w-full text-center py-2 bg-amber-900 text-white rounded-md hover:bg-amber-800">Book</Link>
            </div>
          </div>
        ))}
      </div>

      {!loading && rooms.length === 0 && <p>No rooms found.</p>}
    </div>
  );
}
