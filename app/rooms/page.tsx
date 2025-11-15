import { Suspense } from 'react';
import RoomList from './components/RoomListClient';
import RoomFilters from './components/RoomFilters';
import Spinner from '@/components/ui/Spinner';

export default function RoomsPage() {
  return (
    <main className="py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-navy-blue mb-8">
          Our Rooms & Suites
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="w-full md:w-64">
            <RoomFilters />
          </div>

          {/* Room List */}
          <div className="flex-1">
            <Suspense fallback={
              <div className="flex justify-center items-center h-64">
                <Spinner size="lg" />
              </div>
            }>
              <RoomList />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}