'use client';
import Link from 'next/link';

import { useLang } from '@/providers/LangContext';

export default function Footer() {
  const { t, lang } = useLang();

  return (
    <footer style={{ background: '#0A0A0A', color: '#fff' }}>
      {/* Newsletter */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '64px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 32 }}>
          <div>
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(28px,4vw,44px)', lineHeight: 1.1, marginBottom: 6 }}>
              {t.footer.newsletter}
            </h2>
            <p style={{ color: '#999', fontSize: 14 }}>{t.footer.newsletterSub}</p>
          </div>
          <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', gap: 0, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
            <input type="email" placeholder={t.footer.emailPlaceholder} style={{
              background: 'rgba(255,255,255,0.05)', border: 'none', outline: 'none',
              padding: '12px 18px', color: '#fff', fontSize: 14, minWidth: 240,
            }} />
            <button type="submit" style={{
              background: '#E8281E', border: 'none', color: '#fff',
              padding: '12px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer',
            }}>{t.footer.submit}</button>
          </form>
        </div>
      </div>

      {/* Links */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '56px 24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 40 }}>
        <div>
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, marginBottom: 12 }}>
            DRIVOXE<span style={{ color: '#E8281E' }}>.</span>
          </div>
          <p style={{ color: '#666', fontSize: 13, lineHeight: 1.7 }}>{t.footer.premium}</p>
        </div>

        <div>
          <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#555', marginBottom: 20 }}>{t.footer.quickLink}</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[[t.nav.home,'/'],[lang==='fr'?'À propos':'About Us','/about'],[t.nav.contact,'/contact']].map(([l,h]) => (
              <li key={l}><Link href={h as string} style={{ color: '#888', fontSize: 14, textDecoration: 'none' }}>{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#555', marginBottom: 20 }}>{t.footer.theCars}</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[[t.nav.cars,'/cars'],[t.nav.faq,'/faq']].map(([l,h]) => (
              <li key={l}><Link href={h as string} style={{ color: '#888', fontSize: 14, textDecoration: 'none' }}>{l}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#555', marginBottom: 20 }}>{t.footer.social}</h4>
          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { label: 'Instagram', href: '#', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg> },
              { label: 'Facebook',  href: '#', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg> },
              { label: 'LinkedIn',  href: '#', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg> },
            ].map(item => (
              <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label}
                style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', textDecoration: 'none' }}>
                {item.svg}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '18px 24px', textAlign: 'center' }}>
        <p style={{ color: '#444', fontSize: 12 }}>{t.footer.copy}</p>
      </div>
    </footer>
  );
}
