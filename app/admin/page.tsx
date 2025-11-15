// app/admin/page.tsx
import { redirect } from 'next/navigation';

export default function AdminIndexPage() {
  // Simply redirect to dashboard
  redirect('/admin/dashboard');
}
