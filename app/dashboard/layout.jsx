// app/dashboard/layout.tsx

import { Sidebar } from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}) {

  return (
    <div className="flex h-full bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
