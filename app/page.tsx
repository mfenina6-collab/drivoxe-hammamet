'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase, type Car } from '@/lib/supabase';
import { useLang } from '@/providers/LangContext';

const AVATARS = [
  'https://framerusercontent.com/images/hMZivF5leDWNTvwqVI6zotyRIA.png?width=48',
  'https://framerusercontent.com/images/UhINXP8ya4nnMUoZKVBtTpJw.png?width=48',
  'https://framerusercontent.com/images/PG0WFiItZ6Yyi2KAvE4zRB1Xcc.png?width=48',
];

export default function Home() {
  const { t, lang } = useLang();
  const [cars, setCars] = useState<Car[]>([]);

  useEffect(() => {
    supabase.from('cars').select('*').eq('available', true)
      .order('price_per_day', { ascending: true }).limit(6)
      .then(({ data }) => setCars((data ?? []) as Car[]));
  }, []);

  const testimonials = [
    { name: 'Aleea Thompson', text: lang === 'fr' ? 'Mon expérience Drivoxe était incroyable. La voiture impeccable et le service exceptionnel ont rendu mon séjour inoubliable.' : 'My Drivoxe experience was nothing short of incredible. The pristine car and impeccable service made my trip unforgettable.', avatar: 'https://framerusercontent.com/images/7jJN4J1VoTAxAPmp7oTQB24jnG4.png?width=80' },
    { name: 'Thomas Alfa',    text: lang === 'fr' ? 'La voiture était en parfait état et très confortable. Drivoxe offre un service de qualité à un prix compétitif.' : 'The car I rented was in pristine condition and very comfortable. Overall, Drivoxe provided top-notch service at a competitive price.', avatar: 'https://framerusercontent.com/images/YPYyFDtwkAqi077NkLkCYnNDyPk.jpg?width=80' },
    { name: 'Chelsea Davidson', text: lang === 'fr' ? 'Drivoxe a dépassé mes attentes avec leur service de location exceptionnel. La voiture était impeccable pour notre long road trip.' : 'Drivoxe exceeded my expectations with their exceptional car rental service. The car was immaculate and comfortable for our long road trip.', avatar: 'https://framerusercontent.com/images/X1OZ5syiVGODD0LEXjmKd8dKjhc.jpg?width=80' },
  ];

  const steps = [
    { num: '01', title: t.steps.s1t, desc: t.steps.s1d },
    { num: '02', title: t.steps.s2t, desc: t.steps.s2d },
    { num: '03', title: t.steps.s3t, desc: t.steps.s3d },
    { num: '04', title: t.steps.s4t, desc: t.steps.s4d },
  ];

  const features = [
    { title: t.why.f1t, desc: t.why.f1d },
    { title: t.why.f2t, desc: t.why.f2d },
    { title: t.why.f3t, desc: t.why.f3d },
  ];

  const categories = ['Sedan', 'Sports', 'SUV', 'Coupe', lang === 'fr' ? 'Cabriolet' : 'Convertible'];

  return (
    <div style={{ paddingTop: 68 }}>

      {/* ─── HERO ─── */}
      <section style={{ minHeight: '92vh', display: 'flex', alignItems: 'center', background: '#fff', overflow: 'hidden', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', userSelect: 'none', overflow: 'hidden' }}>
          <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(120px,20vw,280px)', color: 'rgba(232,40,30,0.05)', lineHeight: 1, whiteSpace: 'nowrap' }}>DRIVOXE</span>
        </div>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: [0.22,1,0.36,1] }}>
            <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(56px,7vw,96px)', lineHeight: 1, marginBottom: 20, letterSpacing: 1 }}>
              {t.hero.h1a}<br />{t.hero.h1b}<br /><span style={{ color: '#E8281E' }}>{t.hero.h1c}</span>
            </h1>
            <p style={{ color: '#666', fontSize: 17, lineHeight: 1.7, marginBottom: 36, maxWidth: 420 }}>{t.hero.sub}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/cars" style={{ background: '#E8281E', color: '#fff', padding: '14px 32px', borderRadius: 10, fontWeight: 600, fontSize: 15, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {t.hero.cta} <ArrowRight size={16} />
              </Link>
              <Link href="/about" style={{ background: 'transparent', color: '#0A0A0A', padding: '13px 28px', borderRadius: 10, fontWeight: 600, fontSize: 15, border: '1.5px solid #e5e5e5', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {t.hero.learn}
              </Link>
            </div>
            <div style={{ display: 'flex', gap: 40, marginTop: 48, paddingTop: 32, borderTop: '1px solid #f0f0f0' }}>
              {[{v:'50+',l:t.hero.stat1},{v:'12.5K+',l:t.hero.stat2},{v:'5★',l:t.hero.stat3}].map(s => (
                <div key={s.l}>
                  <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 32, color: '#E8281E', lineHeight: 1 }}>{s.v}</div>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{s.l}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 28 }}>
              {categories.map(c => (
                <Link key={c} href="/cars" style={{ padding: '6px 16px', borderRadius: 50, border: '1.5px solid #e5e5e5', fontSize: 13, fontWeight: 500, color: '#444', textDecoration: 'none' }}>{c}</Link>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.15, ease: [0.22,1,0.36,1] }} style={{ position: 'relative' }}>
            <motion.div animate={{ y: [-5,5,-5] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              style={{ position: 'absolute', top: 24, right: 24, background: '#fff', borderRadius: 12, padding: '12px 18px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 2 }}>
              <div style={{ fontSize: 11, color: '#999' }}>{t.hero.available}</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{t.hero.badge2}</div>
            </motion.div>
            <motion.div animate={{ y: [5,-5,5] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ position: 'absolute', bottom: 24, left: 24, background: '#fff', borderRadius: 12, padding: '12px 18px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 2, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex' }}>
                {AVATARS.map((src, i) => (
                  <img key={i} src={src} alt="user" style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid #fff', marginLeft: i > 0 ? -8 : 0, objectFit: 'cover' }} />
                ))}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>12.5K+ {lang === 'fr' ? 'Personnes' : 'People'}</div>
                <div style={{ fontSize: 11, color: '#999' }}>{t.hero.trusted}</div>
              </div>
            </motion.div>
            <img src="https://framerusercontent.com/images/U9D8DsJNgZUx1tXOG3gYa3k7Ps.png?width=700" alt="Red car"
              style={{ width: '100%', objectFit: 'contain', borderRadius: 20, maxHeight: 500 }} />
          </motion.div>
        </div>
        <style>{`@media(max-width:768px){section>div[style*="grid-template-columns:1fr 1fr"]{grid-template-columns:1fr!important;}}`}</style>
      </section>

      {/* ─── MARQUEE ─── */}
      <div style={{ borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0', padding: '20px 0', overflow: 'hidden' }}>
        <div className="marquee-track" style={{ display: 'flex', gap: 64, whiteSpace: 'nowrap', width: 'max-content' }}>
          {['🇫🇷 France','🇩🇪 Allemagne','🇮🇹 Italie','🇬🇧 Royaume-Uni','🇸🇦 Arabie Saoudite','🇦🇪 Émirats','🇧🇪 Belgique','🇳🇱 Pays-Bas',
            '🇫🇷 France','🇩🇪 Allemagne','🇮🇹 Italie','🇬🇧 Royaume-Uni','🇸🇦 Arabie Saoudite','🇦🇪 Émirats','🇧🇪 Belgique','🇳🇱 Pays-Bas'].map((c,i) => (
            <span key={i} style={{ fontSize: 13, fontWeight: 600, color: '#aaa', letterSpacing: 1 }}>{c}</span>
          ))}
        </div>
      </div>

      {/* ─── FLEET ─── */}
      <section style={{ padding: '96px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ marginBottom: 56, textAlign: 'center' }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#E8281E', marginBottom: 10 }}>{t.fleet.label}</p>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,5vw,60px)' }}>{t.fleet.title}</h2>
          </div>
          {cars.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#aaa', padding: '40px 0' }}>
              {lang === 'fr' ? 'Aucune voiture disponible. Ajoutez des voitures depuis le panneau admin.' : 'No cars available yet. Add cars from the admin panel.'}
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {cars.map((car, i) => (
                <motion.div key={car.id}
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.07 }}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  style={{ background: '#F7F7F7', borderRadius: 16, overflow: 'hidden' }}>
                  <div style={{ padding: '28px 28px 12px', background: '#F7F7F7' }}>
                    {car.image_url
                      ? <img src={car.image_url} alt={car.name} style={{ width: '100%', height: 180, objectFit: 'contain' }} />
                      : <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>No image</div>
                    }
                  </div>
                  <div style={{ padding: '0 20px 20px', background: '#fff', borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
                    <div style={{ fontSize: 13, color: '#999', marginBottom: 4 }}>{t.fleet.from}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 17, color: '#0A0A0A' }}>{car.name}</div>
                        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, color: '#E8281E' }}>{car.price_per_day} TND{t.fleet.perDay}</div>
                      </div>
                      <Link href="/cars" style={{ background: '#0A0A0A', color: '#fff', padding: '9px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>{t.fleet.view}</Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link href="/cars" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, border: '1.5px solid #e5e5e5', padding: '12px 32px', borderRadius: 10, fontWeight: 600, fontSize: 14, color: '#444', textDecoration: 'none' }}>
              {t.fleet.loadMore} <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── WHY DRIVOXE ─── */}
      <section style={{ padding: '96px 24px', background: '#F7F7F7' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#E8281E', marginBottom: 10 }}>{t.why.label}</p>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,5vw,58px)', lineHeight: 1.05, marginBottom: 16, whiteSpace: 'pre-line' }}>{t.why.title}</h2>
            <p style={{ color: '#666', lineHeight: 1.7, marginBottom: 32, maxWidth: 400 }}>{t.why.sub}</p>
            <img src="https://framerusercontent.com/images/an40FJJy9rmYyUknD9QUxhMvLI.webp?width=600" alt="Red car"
              style={{ width: '100%', borderRadius: 16, objectFit: 'cover', height: 280 }} />
          </motion.div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {features.map((item, i) => (
              <motion.div key={item.title}
                initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                style={{ background: '#fff', borderRadius: 14, padding: '24px 28px', marginBottom: 12 }}>
                <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ color: '#888', fontSize: 14, lineHeight: 1.6 }}>{item.desc}</p>
              </motion.div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[{v:'50+',l:t.about.statVehicles},{v:'12.5K+',l:t.about.statCustomers}].map(s => (
                <div key={s.l} style={{ background: '#fff', borderRadius: 14, padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 36, color: '#E8281E' }}>{s.v}</div>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <style>{`@media(max-width:768px){section>div[style*="grid-template-columns:1fr 1fr"]{grid-template-columns:1fr!important;}}`}</style>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section style={{ background: '#0A0A0A', position: 'relative', overflow: 'hidden' }}>
        <img src="https://framerusercontent.com/images/39VC4260TTnBvXgPGHeRqS6fkW0.webp?width=1440" alt=""
          style={{ width: '100%', height: 400, objectFit: 'cover', opacity: 0.35, display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, padding: '64px 24px', display: 'flex', alignItems: 'center' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#E8281E', marginBottom: 12 }}>{t.testimonials.label}</p>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(28px,4vw,48px)', color: '#fff', marginBottom: 36 }}>{t.testimonials.title}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
              {testimonials.map((t2, i) => (
                <motion.div key={t2.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i*0.1, duration: 0.5 }}
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '28px' }}>
                  <p style={{ color: '#ccc', fontSize: 15, lineHeight: 1.7, marginBottom: 24, fontStyle: 'italic' }}>"{t2.text}"</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img src={t2.avatar} alt={t2.name} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                    <span style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{t2.name}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section style={{ padding: '96px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: '#E8281E', marginBottom: 10 }}>{t.steps.label}</p>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(32px,5vw,56px)' }}>{t.steps.title}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, position: 'relative' }}>
            <div style={{ position: 'absolute', top: 40, left: '12.5%', right: '12.5%', height: 1, background: '#f0f0f0' }} />
            {steps.map((s, i) => (
              <motion.div key={s.num} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i*0.1 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: 80, height: 80, borderRadius: 16, border: `2px solid ${i===0?'#E8281E':'#e5e5e5'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, background: '#fff', position: 'relative', zIndex: 1 }}>
                  <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 28, color: i===0?'#E8281E':'#ccc' }}>{s.num}</span>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ color: '#888', fontSize: 13, lineHeight: 1.6 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
        <style>{`@media(max-width:640px){div[style*="grid-template-columns:repeat(4, 1fr)"]{grid-template-columns:repeat(2,1fr)!important;}}`}</style>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <img src="https://framerusercontent.com/images/X6S84teTgNLTbQo1c7UbHnvnw.webp?width=1440" alt=""
          style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', textAlign: 'center', padding: 24 }}>
          <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,6vw,72px)', color: '#fff', lineHeight: 1 }}>
            {lang === 'fr' ? 'Prêt à partir ?' : 'Ready to Go?'}
          </h2>
          <p style={{ color: '#ccc', fontSize: 16, marginTop: 12, marginBottom: 32 }}>
            {lang === 'fr' ? 'Réservez votre voiture où que vous soyez et roulez avec nous !' : 'Book your car wherever you are and ride with us now!'}
          </p>
          <Link href="/cars" style={{ background: '#E8281E', color: '#fff', padding: '14px 40px', borderRadius: 10, fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>
            {lang === 'fr' ? 'Réserver maintenant →' : 'Book Now →'}
          </Link>
        </div>
      </section>

    </div>
  );
}
