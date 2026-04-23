'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, User, LayoutDashboard } from 'lucide-react';
import { useLang } from '@/providers/LangContext';
import { getUserSession, isAdmin } from '@/lib/supabase';

export default function Navbar() {
  const [scrolled,     setScrolled]     = useState(false);
  const [menuOpen,     setMenuOpen]     = useState(false);
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [adminUser,    setAdminUser]    = useState(false);
  const pathname = usePathname();
  const { t, lang, setLang } = useLang();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    getUserSession().then(async s => {
      setUserLoggedIn(!!s);
      if (s) {
        // Check if this user is admin to show the dashboard icon
        const admin = await isAdmin();
        setAdminUser(admin);
      }
    }).catch(() => {});
  }, []);

  const links = [
    { label: t.nav.home,  href: '/' },
    { label: t.nav.cars,  href: '/cars' },
    { label: t.nav.faq,   href: '/faq' },
    { label: t.nav.about, href: '/about' },
  ];

  return (
    <>
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: scrolled ? 'rgba(255,255,255,0.98)' : '#fff',
        boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.08)' : 'none',
        backdropFilter: 'blur(8px)',
        transition: 'all 0.3s ease',
        borderBottom: '1px solid rgba(0,0,0,0.06)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          {/* Logo */}
          <Link href="/" style={{ textDecoration: 'none' }}>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: 1, color: '#0A0A0A' }}>
              DRIVOXE<span style={{ color: '#E8281E' }}>.</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', gap: 32, alignItems: 'center' }} className="hide-mobile">
            {links.map(link => (
              <Link key={link.href} href={link.href} style={{
                textDecoration: 'none', fontSize: 14, fontWeight: 500,
                color: pathname === link.href ? '#E8281E' : '#555',
                borderBottom: pathname === link.href ? '2px solid #E8281E' : '2px solid transparent',
                paddingBottom: 2, transition: 'all 0.2s',
              }}>{link.label}</Link>
            ))}
          </nav>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }} className="hide-mobile">
            {/* Language toggle */}
            <div style={{ display: 'flex', background: '#F3F4F6', borderRadius: 8, padding: 3, gap: 2 }}>
              {(['en', 'fr'] as const).map(l => (
                <button key={l} onClick={() => setLang(l)} style={{
                  padding: '5px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  background: lang === l ? '#fff' : 'transparent',
                  color: lang === l ? '#0A0A0A' : '#888',
                  fontWeight: lang === l ? 700 : 400, fontSize: 13,
                  boxShadow: lang === l ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s',
                }}>{l === 'en' ? 'EN' : 'FR'}</button>
              ))}
            </div>

            {/* Admin dashboard icon — only visible to admins */}
            {adminUser && (
              <Link href="/dashboard-4187a" title="Admin Dashboard"
                style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: 'rgba(232,40,30,0.1)',
                  border: '1.5px solid rgba(232,40,30,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#E8281E', textDecoration: 'none', transition: 'all 0.2s',
                  flexShrink: 0,
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#E8281E'; (e.currentTarget as HTMLElement).style.color = '#fff'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(232,40,30,0.1)'; (e.currentTarget as HTMLElement).style.color = '#E8281E'; }}
              >
                <LayoutDashboard size={16} />
              </Link>
            )}

            {/* Account icon */}
            <Link href="/account"
              title={userLoggedIn ? (lang === 'fr' ? 'Mon compte' : 'My account') : (lang === 'fr' ? 'Se connecter' : 'Sign in')}
              style={{
                width: 36, height: 36, borderRadius: 8,
                background: userLoggedIn ? '#FEF2F2' : '#F3F4F6',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: userLoggedIn ? '#E8281E' : '#555',
                textDecoration: 'none', transition: 'all 0.2s', flexShrink: 0,
              }}>
              <User size={17} />
            </Link>

            <Link href="/contact" style={{
              background: '#E8281E', color: '#fff', padding: '9px 20px',
              borderRadius: 6, fontWeight: 600, fontSize: 14, textDecoration: 'none',
            }}>{t.nav.contact}</Link>
          </div>

          {/* Mobile burger */}
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }} className="show-mobile">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: 'fixed', top: 68, left: 0, right: 0, zIndex: 40,
          background: '#fff', borderBottom: '1px solid #F0F0F0',
          boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
          padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 18,
        }}>
          {links.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
              style={{ textDecoration: 'none', fontSize: 16, fontWeight: 500, color: pathname === link.href ? '#E8281E' : '#333' }}>
              {link.label}
            </Link>
          ))}
          {/* Admin link in mobile menu — only for admins */}
          {adminUser && (
            <Link href="/dashboard-4187a" onClick={() => setMenuOpen(false)}
              style={{ textDecoration: 'none', fontSize: 16, fontWeight: 700, color: '#E8281E', display: 'flex', alignItems: 'center', gap: 8 }}>
              <LayoutDashboard size={18} /> Admin Dashboard
            </Link>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            {(['en', 'fr'] as const).map(l => (
              <button key={l} onClick={() => setLang(l)} style={{
                padding: '7px 16px', borderRadius: 6, border: '1.5px solid',
                borderColor: lang === l ? '#E8281E' : '#E5E5E5',
                background: lang === l ? '#FEF2F2' : '#fff',
                color: lang === l ? '#E8281E' : '#666',
                fontWeight: 600, fontSize: 13, cursor: 'pointer',
              }}>{l === 'en' ? 'EN' : 'FR'}</button>
            ))}
          </div>
          <Link href="/contact" onClick={() => setMenuOpen(false)}
            style={{ background: '#E8281E', color: '#fff', padding: '12px', borderRadius: 6, fontWeight: 600, fontSize: 14, textDecoration: 'none', textAlign: 'center' }}>
            {t.nav.contact}
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) { .hide-mobile { display: none !important; } .show-mobile { display: block !important; } }
        @media (min-width: 769px) { .show-mobile { display: none !important; } }
      `}</style>
    </>
  );
}
