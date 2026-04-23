'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useLang } from '@/providers/LangContext';

function Anim({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.6, delay }}>
      {children}
    </motion.div>
  );
}

export default function AboutPage() {
  const { t, lang } = useLang();

  const values = [
    { title: t.about.v1t, desc: t.about.v1d, emoji: '🚗' },
    { title: t.about.v2t, desc: t.about.v2d, emoji: '📱' },
    { title: t.about.v3t, desc: t.about.v3d, emoji: '💰' },
    { title: t.about.v4t, desc: t.about.v4d, emoji: '⭐' },
  ];

  const stats = [
    { v: '50+',    l: t.about.statVehicles },
    { v: '12.5K+', l: t.about.statCustomers },
    { v: '5★',     l: t.about.statRating },
    { v: '5+',     l: t.about.statYears },
  ];

  return (
    <div style={{ paddingTop: 68 }}>
      {/* Header */}
      <div style={{ background: '#F7F7F7', borderBottom: '1px solid #efefef', padding: '56px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ fontSize: 12, color: '#aaa', marginBottom: 8, letterSpacing: 1 }}>
            HOME / <strong style={{ color: '#0A0A0A' }}>{lang === 'fr' ? 'À PROPOS' : 'ABOUT'}</strong>
          </p>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,5vw,64px)' }}>{t.about.title}</h1>
        </div>
      </div>

      {/* Journey section */}
      <section style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <Anim>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#E8281E', marginBottom: 12 }}>{t.about.journeyLabel}</p>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(32px,4vw,52px)', lineHeight: 1.05, marginBottom: 20, whiteSpace: 'pre-line' }}>{t.about.journeyTitle}</h2>
            <p style={{ color: '#666', lineHeight: 1.8, marginBottom: 16 }}>{t.about.p1}</p>
            <p style={{ color: '#666', lineHeight: 1.8, marginBottom: 28 }}>{t.about.p2}</p>
            <Link href="/cars" style={{ background: '#E8281E', color: '#fff', padding: '13px 28px', borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: 'none', display: 'inline-block' }}>
              {t.about.browse}
            </Link>
          </Anim>
          <Anim delay={0.15}>
            <img src="https://framerusercontent.com/images/an40FJJy9rmYyUknD9QUxhMvLI.webp?width=700"
              alt="Drivoxe cars" style={{ width: '100%', borderRadius: 20, objectFit: 'cover', height: 380 }} />
          </Anim>
        </div>
        <style>{`@media(max-width:768px){section>div[style*="1fr 1fr"]{grid-template-columns:1fr!important;}}`}</style>
      </section>

      {/* Stats */}
      <section style={{ background: '#0A0A0A', padding: '64px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24 }}>
          {stats.map((s, i) => (
            <Anim key={s.l} delay={i * 0.1}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 52, color: '#E8281E', lineHeight: 1 }}>{s.v}</div>
                <div style={{ color: '#666', fontSize: 13, marginTop: 8 }}>{s.l}</div>
              </div>
            </Anim>
          ))}
        </div>
        <style>{`@media(max-width:640px){section>div[style*="repeat(4,1fr)"]{grid-template-columns:repeat(2,1fr)!important;}}`}</style>
      </section>

      {/* Values */}
      <section style={{ padding: '80px 24px', background: '#F7F7F7' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Anim>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#E8281E', marginBottom: 10 }}>
                {lang === 'fr' ? 'NOS VALEURS' : 'OUR VALUES'}
              </p>
              <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(32px,5vw,52px)' }}>
                {lang === 'fr' ? 'Ce qui nous distingue' : 'What Sets Us Apart'}
              </h2>
            </div>
          </Anim>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
            {values.map((v, i) => (
              <Anim key={v.title} delay={i * 0.1}>
                <div style={{ background: '#fff', borderRadius: 16, padding: '28px', height: '100%' }}>
                  <div style={{ fontSize: 36, marginBottom: 16 }}>{v.emoji}</div>
                  <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 10 }}>{v.title}</h3>
                  <p style={{ color: '#888', fontSize: 14, lineHeight: 1.7 }}>{v.desc}</p>
                </div>
              </Anim>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 24px', background: '#fff', textAlign: 'center' }}>
        <Anim>
          <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(32px,5vw,56px)', marginBottom: 16 }}>
            {lang === 'fr' ? 'Prêt pour votre prochaine aventure ?' : 'Ready for Your Next Adventure?'}
          </h2>
          <p style={{ color: '#888', fontSize: 16, marginBottom: 32, maxWidth: 480, margin: '0 auto 32px' }}>
            {lang === 'fr' ? 'Parcourez notre flotte et réservez votre voiture idéale à Hammamet.' : 'Browse our fleet and book your perfect car in Hammamet.'}
          </p>
          <Link href="/contact" style={{ background: '#E8281E', color: '#fff', padding: '14px 36px', borderRadius: 10, fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>
            {lang === 'fr' ? 'Réserver maintenant' : 'Book Now'}
          </Link>
        </Anim>
      </section>
    </div>
  );
}
