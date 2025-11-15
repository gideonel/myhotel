'use client';

export default function RoomFilters() {
  const amenitiesList = [
    'Wi-Fi',
    'Air Conditioning',
    'Mini Bar',
    'Room Service',
    'Sea View',
    'Pool Access'
  ];

  return (
    <form action="/search" method="get">
      <div className="bg-white/20 p-8 rounded-2xl shadow-lg w-full max-w-md md:max-w-lg text-gray-800">

        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Check-In */}
          <input type="date" name="checkIn" className="w-full p-3 bg-white rounded-md text-gray-700 outline-none" />

          {/* Check-Out */}
          <input type="date" name="checkOut" className="w-full p-3 bg-white rounded-md text-gray-700 outline-none" />

          {/* Adults */}
          <input type="number" name="adults" min={1} placeholder="No. of Adults" className="w-full p-3 bg-white rounded-md text-gray-700 outline-none" />

          {/* Children */}
          <input type="number" name="children" min={0} placeholder="No. of Children" className="w-full p-3 bg-white rounded-md text-gray-700 outline-none" />

          {/* Room Type */}
          <select name="roomType" className="w-full p-3 bg-white rounded-md text-gray-700 outline-none">
            <option value="">Room Type</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Suite">Suite</option>
          </select>

          {/* Filter by Rate */}
          <select name="rate" className="w-full p-3 bg-white rounded-md text-gray-700 outline-none">
            <option value="">Filter by Rate</option>
            <option value="low">Low to High</option>
            <option value="high">High to Low</option>
          </select>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-6">
          {amenitiesList.map(a => (
            <label key={a} className="flex items-center gap-1 px-3 py-1 border rounded-md cursor-pointer bg-white">
              <input type="checkbox" name="amenities" value={a} />
              {a}
            </label>
          ))}
        </div>

        {/* Search Button */}
        <button
          type="submit"
          className="w-full py-3 rounded-md bg-amber-900 border-2 border-white text-white font-semibold hover:bg-navy-blue/90 transition-all"
        >
          Search
        </button>
      </div>
    </form>
  );
}
