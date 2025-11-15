'use client';

import UserSidebar from '../../components/layout/UserSidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = {
    name: 'John Doe',
    email: 'johndoe@email.com',
    avatar: '/profile-placeholder.jpg', // replace with user avatar
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <UserSidebar user={user} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
