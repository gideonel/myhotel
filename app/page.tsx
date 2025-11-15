import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import RoomFilters from './rooms/components/RoomFilters';
import connectDB from '@/lib/mongodb';
import RoomModel from '@/models/Room';

interface Room {
  _id: string;
  type: string;
  description: string;
  price: number;
  images: string[];
}

async function getRooms(): Promise<Room[]> {
  // Prefer calling the internal API so the server-side route owns DB access.
  // Use NEXT_PUBLIC_BASE_URL when available (deployed environment); fall back
  // to localhost for local dev. If the fetch fails, return an empty list.
  const base = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${base}/api/rooms`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    const rooms: any[] = data?.rooms || [];
    return rooms.map((r: any) => ({
      _id: String(r._id),
      type: r.type,
      description: r.description,
      price: r.price,
      images: r.images || [],
    }));
  } catch (err) {
    console.error('Failed to fetch rooms from API:', err);
    return [];
  }
}

export default async function Home() {
  const rooms = await getRooms();

  return (
    <main className="bg-cream text-gray-900">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center">
        {/* Background Image */}
        <Image
          src="/images/hero.png"
          alt="Luxury Hotel Room"
          fill
          className="object-cover"
          priority
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40" />

        {/* Content */}
        <div className="relative z-10 container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">

          {/* Left Content (Title & Buttons) */}
          <div className="text-white max-w-xl md:text-left text-center right[-50%]">
            <h1 className="text-6xl md:text-6xl font-bold mb-4">
              Royal Hotel
            </h1>

            <p className="text-lg md:text-2xl mb-10">
              More than just a room, it’s an experience.
            </p>

            {/* Buttons */}
            <div className="flex justify-center md:justify-start gap-6 mt-8">
              <Link href="/login">
                <Button
                  variant="secondary"
                  className="bg-blue-950 border-2 border-white text-white hover:bg-blue-900 hover:border-blue-200 transition-all px-6 py-3 rounded-md"
                >
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  variant="primary"
                  className="bg-amber-900 border-2 border-white text-white hover:bg-amber-800 hover:border-amber-200 transition-all px-6 py-3 rounded-md"
                >
                  Create Account
                </Button>
              </Link>
            </div>
          </div>

          <RoomFilters/>
        </div>
      </section>

      {/* Intro Section */}
      <section className="relative z-20 -mt-10 flex justify-center">
        <div className="bg-amber-900 text-center py-8 px-10 rounded-md shadow-lg relative max-w-4xl w-[90%]">
          {/* Top White Line */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[80%] h-[2px] bg-white opacity-80" />

          {/* Content */}
          <p className="text-lg text-white leading-relaxed">
            Welcome to Royal Hotel, your perfect escape for comfort, style, and unforgettable hospitality.
            Whether you're here for business or leisure, enjoy modern amenities, exceptional service,
            and a stay tailored to you.
          </p>

          {/* Bottom White Line */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[80%] h-[2px] bg-white opacity-80" />
        </div>
      </section>


      {/* Featured Rooms Section */}
      <section className="py-16 bg-cream">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-navy-blue text-center mb-12">
            Rooms
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {rooms.slice(0, 3).map((room) => (
              <div
                key={room._id}
                className="bg-white rounded-lg overflow-hidden shadow-custom hover:shadow-lg transition-shadow"
              >
                <Image
                  src={room.images[0] || '/images/room-placeholder.jpg'}
                  alt={room.type}
                  width={600}
                  height={400}
                  className="w-full h-64 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-navy-blue capitalize mb-2">
                    {room.type} Room
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {room.description || 'Experience premium comfort and modern luxury.'}
                  </p>
                  <p className="font-semibold mb-4">
                    Starting at ${room.price} per night
                  </p>
                  <Link href={`/rooms/${room._id}`}>
                    <Button variant="outline">View Details</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/packages">
              <Button variant="outline">See All Rooms</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      {/* Promotions Section */}
      <section className="relative bg-white py-20 overflow-hidden">
        <div className="container mx-auto px-4 relative">
          {/* Section Title */}
          <div className="mb-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-navy-blue">
              Promotions & Amenities
            </h2>
            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              Enjoy special offers designed to make your stay even more memorable —
              from complimentary dinner to VIP pool access and deluxe upgrades.
            </p>
          </div>

          {/* Layered Promo Layout */}
          <div className="relative h-[900px] md:h-[750px] lg:h-[800px]">
            {/* Discounted Deluxe Upgrade */}
            <div className="absolute top-0 left-0 w-3/5 md:w-1/2 md:w-[55%] h-72 rounded-lg overflow-hidden z-30 shadow-lg">
              <Image
                src="/images/promotions/deluxe.png"
                alt="Discounted Deluxe Upgrade"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white text-lg md:text-xl font-semibold text-center">
                  Discounted to Free Deluxe Upgrade
                </p>
              </div>
            </div>

            {/* Dinner on Arrival */}
            <div className="absolute top-46 right-0 w-2/5 md:w-[55%] h-72 rounded-lg overflow-hidden z-20 shadow-md">
              <Image
                src="/images/promotions/dinner.png"
                alt="Dinner on Arrival"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white text-lg md:text-xl font-semibold text-center">
                  Dinner on Arrival
                </p>
              </div>
            </div>

            {/* VIP Pool */}
            <div className="absolute top-70 w-2/3 md:w-[60%] h-72 rounded-lg overflow-hidden z-10 shadow-md">
              <Image
                src="/images/promotions/pool.png"
                alt="VIP Swimming Pool"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white text-lg md:text-xl font-semibold text-center">
                  VIP Swimming Pool
                </p>
              </div>
            </div>

            {/* Lounge Bar */}
            <div className="absolute bottom-16 right-1 w-3/4 md:w-[55%] h-64 rounded-lg overflow-hidden z-0 shadow-lg">
              <Image
                src="/images/promotions/bar.png"
                alt="World Class Lounge Bar"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white text-lg md:text-xl font-semibold text-center">
                  World-Class Lounge Bar
                </p>
              </div>
            </div>

            {/* Promo Description Card */}
            <div className="absolute right-[1%] bg-cream p-8 rounded-lg shadow-xl md:w-[45%]">
              <h3 className="text-2xl font-semibold text-navy-blue mb-3 text-right">Promotions</h3>
              <p className="text-gray-700 leading-relaxed">
                Enjoy a discounted room upgrade when available and complimentary dinner on arrival, among other promo offers;  a warm welcome to elevate your stay.
              </p>
            </div>
          </div>

          {/* Amenities Text */}
          <div className="absolute left-[1%] bottom-16 bg-cream p-8 rounded-lg shadow-xl  md:w-[45%]">
            <h3 className="text-2xl font-semibold text-navy-blue mb-3">Amenities</h3>
            <p className="text-gray-700 leading-relaxed">
              Want to experience superior amenities? Sip handcrafted cocktails in our chic Lounge Bar
              or unwind in the exclusive VIP Pool area — both designed for ultimate relaxation and style.
            </p>
          </div>
        </div>
      </section>

      {/* Subscribe Section */}
      <section className="bg-[#fdfbf7] py-16 text-center">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-navy-blue mb-4">
            Subscribe to Get Updates
          </h3>
          <form className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-2xl mx-auto">
            <input
              type="email"
              required
              placeholder="Enter your email"
              className="w-full sm:flex-1 px-6 py-4 rounded-[3%] bg-white border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-navy-blue"
            />
            <button
              type="submit"
              className="px-10 py-4 rounded-[3%] bg-blue-950 text-white font-semibold hover:bg-navy-blue/90 transition-all shadow-md"
            >
              Subscribe
            </button>
          </form>

        </div>
      </section>
    </main>
  );
}
