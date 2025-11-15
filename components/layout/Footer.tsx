import Image from "next/image";
import Link from "next/link";

const MAP_QUERY = encodeURIComponent("#2135 Reu Hodge, St. Laurent, Quebec City, Canada");
const MAP_EMBED_NO_KEY = `https://www.google.com/maps?q=${MAP_QUERY}&output=embed`;

export default function Footer() {
  return (
    <footer>
      <div className="bg-amber-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Map */}
          <div className="w-full rounded-lg overflow-hidden shadow-sm">
            <div className="relative w-full" style={{ paddingTop: "100%" }}>
              <iframe
                title="Royal Hotel location"
                src={MAP_EMBED_NO_KEY}
                className="absolute inset-0 w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact Info */}
          <div className="flex-1">
            <h3 className="text-yellow-400 text-lg font-semibold mb-3">Contact Us</h3>
            <p>#2135 Reu Hodge, St. Laurent</p>
            <p>H4T 0GR, Quebec City, Canada.</p>
            <p>Phone: +(204) 000 00000</p>
            <p>Email: info@royalhotel.com</p>
          </div>

          {/* Quick Links + Payments */}
          <div className="flex-1 flex flex-col justify-between mt-8 md:mt-0">
            <div>
              <h3 className="text-yellow-400 text-lg font-semibold mb-3">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/packages" className="hover:text-yellow-400">Packages</Link></li>
                <li><Link href="/about" className="hover:text-yellow-400">About Us</Link></li>
                <li><Link href="/rooms" className="hover:text-yellow-400">Rooms</Link></li>
                <li><Link href="/contact" className="hover:text-yellow-400">Contact Us</Link></li>
                <li><Link href="/login?role=admin" className="hover:text-yellow-400">Admin Login</Link></li>
              </ul>
            </div>

            {/* Payment icons */}
            <div className="mt-6 flex items-center gap-4 flex-wrap">
              <Image src="/icons/mastercard.png" alt="mastercard" width={48} height={28} />
              <Image src="/icons/visa.png" alt="visa" width={48} height={28} />
              <Image src="/icons/paypal.png" alt="paypal" width={48} height={28} />
              <Image src="/icons/interac.png" alt="interac" width={48} height={28} />
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-blue-950 text-white text-center py-4 text-sm">
        © 2025 All rights Reserved | Royal Hotel
      </div>
    </footer>
  );
}
