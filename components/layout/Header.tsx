'use client'

import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Menu } from 'lucide-react';

export default function Header() {
  const menuItems = ["HOME", "PACKAGES", "ABOUT US", "ROOMS", "AMENITIES", "CONTACT US"];
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<number | null>(null);
  const router = useRouter();
  const [mobileTopOpen, setMobileTopOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const fetchSuggestions = async (q: string) => {
    if (!q || q.trim().length === 0) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/rooms/suggest?q=${encodeURIComponent(q)}`);
      if (!res.ok) return;
      const data = await res.json();
      setSuggestions(data || []);
      setShowSuggestions(true);
    } catch (err) {
      console.error('Suggestion fetch failed', err);
    }
  };

  const onChange = (val: string) => {
    setSearch(val);
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    // debounce
    // @ts-ignore
    debounceRef.current = window.setTimeout(() => fetchSuggestions(val), 250);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // navigate to search page with query param
      router.push(`/search?query=${encodeURIComponent(search)}`);
      setShowSuggestions(false);
    }
  };

  const onSelectSuggestion = (id: string) => {
    setShowSuggestions(false);
    router.push(`/rooms/${id}`);
  };

  return (
    <header className="bg-blue-900 text-white">

      {/* Top Bar */}
      <div className="bg-blue-900 py-4">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.png" width={70} height={50} alt="Royal Hotel" />
          </Link>

          {/* Desktop: Right-aligned items */}
          <div className="hidden md:flex items-center gap-4">
            <span>EN</span>
            <a href="tel:+12000000000" className="hover:text-yellow-400">+1 200 000 0000</a>
            <Link href="/login" className="hover:text-yellow-400">LOGIN</Link>
            <Link href="/signup" className="hover:text-yellow-400">CREATE ACCOUNT</Link>
            <Link href="/login?role=staff" className="hover:text-yellow-400">STAFF</Link>
            <Link href="/rooms" className="ml-4 bg-amber-800 px-4 py-1 rounded shadow hover:opacity-90">
              BOOK YOUR STAY
            </Link>
          </div>

          {/* Mobile: Toggle */}
          <button
            className="md:hidden"
            onClick={() => setMobileTopOpen(!mobileTopOpen)}
          >
            <Menu className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileTopOpen && (
          <div className="md:hidden px-4 mt-2 flex flex-col gap-2 text-white">
            <span>EN</span>
            <a href="tel:+12000000000" className="hover:text-yellow-400">+1 200 000 0000</a>
            <Link href="/login" className="hover:text-yellow-400">LOGIN</Link>
            <Link href="/signup" className="hover:text-yellow-400">CREATE ACCOUNT</Link>
            <Link href="/login?role=staff" className="hover:text-yellow-400">STAFF</Link>
            <Link href="/rooms" className="bg-amber-800 px-4 py-1 rounded shadow hover:opacity-90 text-center">
              BOOK YOUR STAY
            </Link>
          </div>
        )}
      </div>

      {/* Main Nav */}
      <div className="bg-blue-950">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-12">

          {/* Desktop Menu */}
          <nav className="hidden md:flex flex-1 justify-center space-x-6 text-white font-medium whitespace-nowrap">
            {menuItems.map((item) => (
              <Link
                key={item}
                href={item === "HOME" ? "/" : `/${item.toLowerCase().replace(/ /g, "")}`}
                className="hover:text-yellow-400"
              >
                {item}
              </Link>
            ))}
          </nav>

          {/* Desktop Search */}
          <div className="hidden md:block ml-0 relative">
            <input
              type="text"
              placeholder="Search rooms or types..."
              value={search}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={onKeyDown}
              onFocus={() => search && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              className="rounded-full px-4 py-1 w-40 md:w-64 focus:outline-none text-black bg-white"
            />

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute mt-2 right-0 w-64 bg-white text-gray-900 rounded shadow-lg z-50 overflow-hidden">
                {suggestions.map((s) => (
                  <button
                    key={s._id}
                    onClick={() => onSelectSuggestion(String(s._id))}
                    className="flex items-center gap-3 px-3 py-2 w-full text-left hover:bg-gray-100"
                  >
                    <div className="w-12 h-8 relative rounded overflow-hidden bg-gray-200">
                      {s.images && s.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.images[0]} alt={s.type} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-300" />
                      )}
                    </div>
                    <div className="truncate">{s.type || s.name || 'Room'}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Nav Toggle */}
          <button
            className="md:hidden"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
          >
            <Menu className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileNavOpen && (
          <div className="md:hidden px-4 mt-2 flex flex-col gap-2 text-white">
            {menuItems.map((item) => (
              <Link
                key={item}
                href={item === "HOME" ? "/" : `/${item.toLowerCase().replace(/ /g, "")}`}
                className="hover:text-yellow-400"
              >
                {item}
              </Link>
            ))}
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-full px-4 py-1 w-full focus:outline-none text-black bg-white mt-2"
            />
          </div>
        )}
      </div>
    </header>
  );
}
