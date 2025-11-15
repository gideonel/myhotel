import Image from "next/image";
import Link from "next/link";
import { getImageSrc } from '@/lib/getImageSrc';
import {
  Users,
  Bed,
  Ruler,
  Ban,
  Armchair,
  ShowerHead,
  Snowflake,
  ConciergeBell,
  Wifi,
  Tv,
  Accessibility,
} from "lucide-react";

const AMENITY_ICONS: Record<string, { icon: JSX.Element; label: string }> = {
  persons: { icon: <Users size={18} />, label: "Max Occupancy" },
  king_bed: { icon: <Bed size={18} />, label: "King Bed" },
  queen_bed: { icon: <Bed size={18} />, label: "Queen Bed" },
  double_bed: { icon: <Bed size={18} />, label: "Double Bed" },
  area: { icon: <Ruler size={18} />, label: "Room Size" },
  no_smoking: { icon: <Ban size={18} />, label: "No Smoking" },
  lounge_chair: { icon: <Armchair size={18} />, label: "Lounge Seating" },
  walk_in_shower: { icon: <ShowerHead size={18} />, label: "Walk-In Shower" },
  air_conditioning: { icon: <Snowflake size={18} />, label: "Air Conditioning" },
  room_service: { icon: <ConciergeBell size={18} />, label: "Room Service" },
  wifi: { icon: <Wifi size={18} />, label: "High-Speed WiFi" },
  tv: { icon: <Tv size={18} />, label: "Smart TV" },
  accessible: { icon: <Accessibility size={18} />, label: "Accessible" },
};

interface RoomCardProps {
  id: string;
  title: string;
  description: string;
  price: number;
  images?: string[];
  image?: string;
  amenities: string[];
}

export default function RoomCard({
  id,
  title,
  description,
  price,
  images,
  image,
  amenities,
}: RoomCardProps) {
  const cover = (images && images.length > 0) ? images[0] : image;
  const src = getImageSrc(cover as string | undefined);

  return (
    // <div className="bg-[#F6EDE2] border border-[#E7D7C7] rounded-xl overflow-hidden shadow-sm p-5 md:p-7 flex flex-col md:flex-row gap-6">
        <div className="max-w-3xl mx-auto bg-[#F6EDE2] border border-[#E7D7C7] rounded-xl overflow-hidden shadow-sm p-6 md:p-8 flex flex-col md:flex-row gap-6">

      {/* Image */}
      {/* <div className="relative w-full md:w-1/2 h-56 rounded-lg overflow-hidden"> */}
      <div className="relative w-full md:w-1/2 h-72 rounded-lg overflow-hidden">
        <Image
          src={src}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
          {...(src && (src.startsWith('data:') || src.startsWith('blob:')) ? { unoptimized: true, loader: () => src } : {})}
        />
      </div>

      {/* Content */}
      {/* <div className="flex flex-col justify-between w-full md:w-1/2"> */}
      <div className="flex flex-col justify-between w-full md:w-1/2">
        <div>
          <h3 className="text-2xl font-semibold text-[#5B2E13]">{title}</h3>
          <p className="mt-2 text-gray-700 leading-relaxed">{description}</p>

          <h4 className="mt-4 mb-2 font-semibold text-[#5B2E13]">Features & Amenities:</h4>

          {/* Dynamic Amenities */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-gray-700 mt-3">
            {amenities.map((amenity, index) => {
              const item = AMENITY_ICONS[amenity];
              return item ? (
                <div key={index} className="flex items-center gap-2">
                  {item.icon} {item.label}
                </div>
              ) : null;
            })}
          </div>
        </div>

        {/* Price + Button */}
        <div className="flex items-center justify-between mt-6">
          <div className="text-[#5B2E13] font-bold text-lg">
            ${price} <span className="font-normal text-sm">CAD / night</span>
            <p className="text-xs text-gray-600">Excludes tax</p>
          </div>

          <Link
            href={`/rooms/${id}`}
            className="bg-[#5B2E13] text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-[#4a240f] transition-colors"
          >
            RESERVE NOW
          </Link>
        </div>
      </div>
    </div>
  );
}
