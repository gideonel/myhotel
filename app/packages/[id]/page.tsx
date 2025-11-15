import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';
import ReservationForm from './components/ReservationForm';
import Button from '@/components/ui/Button';
import RoomGallery from '@/components/RoomGallery';

interface Props {
  params: {
    id: string;
  };
}

async function getRoom(id: string) {
  await connectDB();
  const room = await Room.findById(id).lean();
  if (!room) notFound();
  return room;
}

export default async function RoomPage({ params }: Props) {
  const room: any = await getRoom(params.id);

  return (
    <main className="py-8">
      <div className="container mx-auto px-4">
        {/* Room Images (gallery) */}
        <div className="mb-8">
          <RoomGallery images={room.images || []} />
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Room Details */}
          <div className="md:col-span-2">
            <h1 className="text-3xl font-bold text-navy-blue mb-4">
              {room.type}
            </h1>
            
            <div className="prose max-w-none mb-6">
              <p>{room.description}</p>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-navy-blue mb-4">
                Room Features
              </h2>
              <ul className="grid grid-cols-2 gap-4">
                {room.amenities.map((amenity: string) => (
                  <li key={amenity} className="flex items-center space-x-2">
                    <svg
                      className="w-5 h-5 text-gold"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{amenity}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-navy-blue mb-4">
                Room Policies
              </h2>
              <ul className="space-y-2 text-gray-600">
                <li>Check-in: 3:00 PM</li>
                <li>Check-out: 11:00 AM</li>
                <li>No smoking</li>
                <li>No pets allowed</li>
              </ul>
            </div>
          </div>

          {/* Reservation Form */}
          <div>
            <div className="bg-white p-6 rounded-lg shadow-custom sticky top-8">
              <div className="text-2xl font-bold text-gold mb-4">
                ${room.price}<span className="text-sm text-gray-500">/night</span>
              </div>
              <ReservationForm roomId={params.id} price={room.price} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}