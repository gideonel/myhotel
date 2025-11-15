import RoomCard from '@/components/ui/RoomCard';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';

async function getRooms() {
  await connectDB();
  const rooms = await Room.find({ status: 'available' }).lean();
  return rooms as any[];
}

export default async function RoomList() {
  const rooms = await getRooms();

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {rooms.map((room) => (
        <RoomCard
          key={room._id.toString()}
          id={room._id.toString()}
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