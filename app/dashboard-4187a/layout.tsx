'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase, isAdmin, adminSignOut } from '@/lib/supabase';
import { Car, BookOpen, LayoutDashboard, LogOut, ExternalLink, Menu, Settings, Users, MessageCircle } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/admin',           icon: LayoutDashboard },
  { label: 'Cars',      href: '/dashboard-4187a/cars',       icon: Car },
  { label: 'Bookings',  href: '/dashboard-4187a/bookings',   icon: BookOpen },
  { label: 'Live Chat', href: '/dashboard-4187a/chat',       icon: MessageCircle },
  { label: 'Users',     href: '/dashboard-4187a/users',      icon: Users },
  { label: 'Settings',  href: '/dashboard-4187a/settings',   icon: Settings },
];

type Status = 'checking' | 'allowed' | 'not_logged_in' | 'not_admin';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router      = useRouter();
  const pathname    = usePathname();
  const [status,       setStatus]       = useState<Status>('checking');
  const [sidebarOpen,  setSidebarOpen]  = useState(false);

  useEffect(() => {
    const check = async () => {
      // First check if logged in at all
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setStatus('not_logged_in');
        return;
      }
      // Then check if they are admin
      const admin = await isAdmin();
      setStatus(admin ? 'allowed' : 'not_admin');
    };
    check();
  }, []);

  // ── Loading ──────────────────────────────────────────────────
  if (status === 'checking') {
    return (
      <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid rgba(232,40,30,0.3)', borderTopColor: '#E8281E', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Not logged in — send to login ────────────────────────────
  if (status === 'not_logged_in') {
    return (
      <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ textAlign: 'center', maxWidth: 380 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🔐</div>
          <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 10 }}>Authentication Required</h1>
          <p style={{ color: '#666', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
            You need to sign in with an admin account to access this page.
          </p>
          <Link href="/login" style={{ background: '#E8281E', color: '#fff', padding: '12px 32px', borderRadius: 10, fontWeight: 700, fontSize: 14, textDecoration: 'none', display: 'inline-block' }}>
            Sign In →
          </Link>
        </div>
      </div>
    );
  }

  // ── Logged in but NOT admin ──────────────────────────────────
  if (status === 'not_admin') {
    return (
      <div style={{ minHeight: '100vh', background: '#0A0A0A', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🚫</div>
          <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 10 }}>Access Denied</h1>
          <p style={{ color: '#666', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
            Your account does not have administrator privileges.<br />
            Contact the site owner to request access.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/" style={{ background: '#E8281E', color: '#fff', padding: '12px 28px', borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
              ← Back to Website
            </Link>
            <button onClick={async () => { await adminSignOut(); router.push('/login'); }}
              style={{ background: 'rgba(255,255,255,0.06)', color: '#aaa', padding: '12px 28px', borderRadius: 10, fontWeight: 600, fontSize: 14, border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Allowed — show admin panel ───────────────────────────────
  const handleSignOut = async () => {
    await adminSignOut();
    router.replace('/login');
  };

  const Sidebar = () => (
    <aside style={{
      width: 240, background: '#0A0A0A', minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 40,
    }}>
      <div style={{ padding: '28px 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, color: '#fff', letterSpacing: 1 }}>
          DRIVOXE<span style={{ color: '#E8281E' }}>.</span>
        </div>
        <div style={{ color: '#E8281E', fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginTop: 4 }}>Admin Panel</div>
      </div>

      <nav style={{ padding: '20px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {navItems.map(item => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px', borderRadius: 10, textDecoration: 'none',
              background: active ? 'rgba(232,40,30,0.15)' : 'transparent',
              color: active ? '#E8281E' : '#888',
              fontWeight: active ? 600 : 400, fontSize: 14,
              borderLeft: active ? '3px solid #E8281E' : '3px solid transparent',
              transition: 'all 0.2s',
            }}>
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Link href="/" target="_blank" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, textDecoration: 'none', color: '#555', fontSize: 14 }}>
          <ExternalLink size={18} /> View Site
        </Link>
        <button onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: 'none', border: 'none', cursor: 'pointer', color: '#555', fontSize: 14, textAlign: 'left', width: '100%' }}>
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#111' }}>
      <div className="admin-sidebar-desktop"><Sidebar /></div>

      {sidebarOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 39, background: 'rgba(0,0,0,0.5)' }} onClick={() => setSidebarOpen(false)}>
          <div onClick={e => e.stopPropagation()}><Sidebar /></div>
        </div>
      )}

      <div style={{ flex: 1, marginLeft: 240, minHeight: '100vh', display: 'flex', flexDirection: 'column' }} className="admin-main">
        <div style={{ height: 60, background: '#0D0D0D', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', position: 'sticky', top: 0, zIndex: 30 }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: '#fff', padding: 4 }} className="admin-burger">
            <Menu size={22} />
          </button>
          <div style={{ color: '#fff', fontWeight: 600, fontSize: 15 }}>
            {navItems.find(n => n.href === pathname)?.label ?? 'Admin'}
          </div>
          <div style={{ color: '#E8281E', fontSize: 12, fontWeight: 600, background: 'rgba(232,40,30,0.1)', padding: '4px 12px', borderRadius: 20 }}>
            ● Live
          </div>
        </div>
        <div style={{ flex: 1, padding: 28 }}>{children}</div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .admin-sidebar-desktop { display: none !important; }
          .admin-main { margin-left: 0 !important; }
          .admin-burger { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
