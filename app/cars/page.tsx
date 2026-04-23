'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { supabase, type Car } from '@/lib/supabase';
import { useLang } from '@/providers/LangContext';

export default function CarsPage() {
  const { t, lang } = useLang();
  const [cars,    setCars]    = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [active,  setActive]  = useState<string>(t.cars.allCats);
  const [search,  setSearch]  = useState('');

  useEffect(() => {
    supabase
      .from('cars')
      .select('*')
      .eq('available', true)
      .order('price_per_day', { ascending: true })
      .then(({ data }) => {
        setCars((data ?? []) as Car[]);
        setLoading(false);
      });
  }, []);

  // Reset active category label when language changes
  useEffect(() => {
    setActive(t.cars.allCats);
  }, [lang]);

  const categories = [t.cars.allCats, ...Array.from(new Set(cars.map(c => c.category))).sort()];

  const filtered = cars.filter(c => {
    const catOk    = active === t.cars.allCats || c.category === active;
    const searchOk = c.name.toLowerCase().includes(search.toLowerCase());
    return catOk && searchOk;
  });

  return (
    <div style={{ paddingTop: 68 }}>
      {/* Hero banner */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <img src="https://framerusercontent.com/images/bJiZ7hPNK9L3yWiMDE3Xmxl53A.png?width=1440" alt=""
          style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 48px' }}>
          <p style={{ color: '#aaa', fontSize: 12, marginBottom: 8, letterSpacing: 2 }}>HOME / <strong style={{ color: '#fff' }}>{lang === 'fr' ? 'VOITURES' : 'CARS'}</strong></p>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,6vw,72px)', color: '#fff', lineHeight: 1 }}>{t.cars.title}</h1>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '56px 24px' }}>
        {/* Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 48 }}>
          <div style={{ position: 'relative', flex: '0 0 auto' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.cars.searchPlaceholder}
              style={{ paddingLeft: 36, paddingRight: 16, paddingTop: 10, paddingBottom: 10, border: '1.5px solid #e5e5e5', borderRadius: 8, fontSize: 13, outline: 'none', width: 200 }} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setActive(cat)} style={{
                padding: '9px 18px', borderRadius: 50, fontWeight: 600, fontSize: 12, cursor: 'pointer',
                background: active === cat ? '#E8281E' : '#fff',
                color: active === cat ? '#fff' : '#555',
                border: active === cat ? '1.5px solid #E8281E' : '1.5px solid #e5e5e5',
                transition: 'all 0.2s',
              }}>{cat}</button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
            {[...Array(6)].map((_,i) => (
              <div key={i} style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #f0f0f0' }}>
                <div style={{ height: 200, background: 'linear-gradient(90deg,#f5f5f5 25%,#ebebeb 50%,#f5f5f5 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
                <div style={{ padding: 20 }}>
                  <div style={{ height: 14, background: '#f0f0f0', borderRadius: 6, marginBottom: 10, width: '70%' }} />
                  <div style={{ height: 20, background: '#f0f0f0', borderRadius: 6, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
            <AnimatePresence>
              {filtered.length === 0 ? (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '80px 0', color: '#aaa' }}>
                  {cars.length === 0
                    ? <p>{lang === 'fr' ? 'Aucune voiture disponible pour le moment.' : 'No cars in the fleet yet.'}</p>
                    : <p>{t.cars.noResults} "{search}"</p>
                  }
                </div>
              ) : filtered.map((car, i) => (
                <motion.div key={car.id} layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22, delay: i * 0.04 }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  style={{ background: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', overflow: 'hidden', position: 'relative', boxShadow: '0 2px 12px rgba(0,0,0,0.05)' }}>
                  {car.tag && (
                    <div style={{ position: 'absolute', top: 12, left: 12, background: '#E8281E', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 9px', borderRadius: 5, zIndex: 1 }}>
                      {car.tag}
                    </div>
                  )}
                  <div style={{ background: '#F7F7F7', padding: '24px 24px 8px' }}>
                    {car.image_url ? (
                      <img src={car.image_url} alt={car.name} style={{ width: '100%', height: 170, objectFit: 'contain' }} />
                    ) : (
                      <div style={{ height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: 13 }}>
                        {lang === 'fr' ? 'Pas d\'image' : 'No image'}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '16px 20px 20px' }}>
                    <div style={{ fontSize: 11, color: '#bbb', fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>{car.category}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, color: '#111' }}>{car.name}</div>
                    <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#999', marginBottom: 14 }}>
                      <span>👤 {car.seats} {t.cars.seats}</span>
                      <span>⚡ {car.hp}hp</span>
                      <span>⚙️ {car.transmission}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontSize: 11, color: '#bbb' }}>{t.fleet.from}</div>
                        <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, color: '#E8281E', lineHeight: 1 }}>
                          {car.price_per_day} TND<span style={{ fontSize: 14, color: '#aaa' }}>{t.cars.perDay}</span>
                        </div>
                      </div>
                      <Link href="/contact" style={{ background: '#0A0A0A', color: '#fff', padding: '10px 22px', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
                        {t.cars.book}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  );
}
