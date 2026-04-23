'use client';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LiveChatWidget from '@/components/LiveChatWidget';

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminOrLogin = pathname.startsWith('/dashboard-4187a') || pathname === '/login';

  return (
    <>
      {!isAdminOrLogin && <Navbar />}
      <main>{children}</main>
      {!isAdminOrLogin && <Footer />}
      {/* Live chat widget — shown on all public pages */}
      {!isAdminOrLogin && <LiveChatWidget />}
    </>
  );
}
