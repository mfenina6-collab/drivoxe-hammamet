'use client';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase, getSettings, type Car, type SiteSettings } from '@/lib/supabase';
import { useLang } from '@/providers/LangContext';

export default function ContactPage() {
  const { t, lang } = useLang();
  const [submitted, setSubmitted] = useState(false);
  const [sending,   setSending]   = useState(false);
  const [error,     setError]     = useState('');
  const [form,      setForm]      = useState({ name:'', email:'', phone:'', car:'', message:'' });
  const [cars,      setCars]      = useState<Car[]>([]);
  const [settings,  setSettings]  = useState<SiteSettings | null>(null);

  useEffect(() => {
    supabase.from('cars').select('name, price_per_day')
      .eq('available', true).order('price_per_day')
      .then(({ data }) => setCars((data ?? []) as Car[]));
    getSettings().then(setSettings);
    // Pre-fill form with logged-in user's info
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const name  = session.user.user_metadata?.full_name ?? '';
        const email = session.user.email ?? '';
        setForm(f => ({ ...f, name, email }));
      }
    });
  }, []);

  const set = (k: string) =>
    (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');

    try {
      // Get logged-in user if any
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id ?? null;

      const { error: err } = await supabase.from('bookings').insert([{
        name:     form.name.trim(),
        email:    form.email.trim(),
        phone:    form.phone.trim(),
        car_name: form.car,
        message:  form.message.trim(),
        status:   'pending',
        user_id:  userId,
      }]);

      if (err) {
        console.error('Insert error:', err);
        setError(`Erreur (${err.code}): ${err.message}`);
        return;
      }

      setSubmitted(true);
    } catch (ex: any) {
      console.error('Unexpected error:', ex);
      setError(ex?.message ?? 'Erreur inconnue');
    } finally {
      setSending(false);
    }
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '13px 16px', border: '1.5px solid #e5e5e5',
    borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit',
    background: '#fff', boxSizing: 'border-box',
  };

  const contactItems = [
    { icon: Phone,  label: lang === 'fr' ? 'Téléphone' : 'Phone',   value: settings?.phone   ?? '+216 XX XXX XXX' },
    { icon: Mail,   label: 'Email',                                  value: settings?.email   ?? 'info@drivoxe.com' },
    { icon: MapPin, label: lang === 'fr' ? 'Adresse' : 'Location',  value: settings?.address ?? 'Avenue Habib Bourguiba, Hammamet, Tunisie' },
    { icon: Clock,  label: t.contact.hours,                          value: settings?.hours   ?? t.contact.hoursVal },
  ];

  return (
    <div style={{ paddingTop: 68 }}>
      {/* Header */}
      <div style={{ background: '#F7F7F7', borderBottom: '1px solid #efefef', padding: '56px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ fontSize: 12, color: '#aaa', marginBottom: 8, letterSpacing: 1 }}>
            HOME / <strong style={{ color: '#0A0A0A' }}>CONTACT</strong>
          </p>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,5vw,64px)' }}>
            {t.contact.title}
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '64px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64 }}>

          {/* Form */}
          <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.5 }}>
            <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 6 }}>{t.contact.formTitle}</h2>
            <p style={{ color: '#888', fontSize: 14, marginBottom: 28 }}>{t.contact.formSub}</p>

            {submitted ? (
              <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 14, padding: '48px 40px', textAlign: 'center' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
                <h3 style={{ color: '#166534', fontWeight: 700, fontSize: 20, marginBottom: 8 }}>{t.contact.successTitle}</h3>
                <p style={{ color: '#15803d', fontSize: 14 }}>{t.contact.successSub}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <input required placeholder={t.contact.name} value={form.name} onChange={set('name')} style={inp}
                    onFocus={e=>(e.target.style.borderColor='#E8281E')} onBlur={e=>(e.target.style.borderColor='#e5e5e5')} />
                  <input required type="email" placeholder={t.contact.email} value={form.email} onChange={set('email')} style={inp}
                    onFocus={e=>(e.target.style.borderColor='#E8281E')} onBlur={e=>(e.target.style.borderColor='#e5e5e5')} />
                </div>
                <input placeholder={t.contact.phone} value={form.phone} onChange={set('phone')} style={inp}
                  onFocus={e=>(e.target.style.borderColor='#E8281E')} onBlur={e=>(e.target.style.borderColor='#e5e5e5')} />
                <select value={form.car} onChange={set('car')} style={{ ...inp, color: form.car ? '#0A0A0A' : '#aaa' }}>
                  <option value="">{t.contact.selectCar}</option>
                  {cars.map(c => (
                    <option key={c.name} value={c.name}>
                      {c.name} — {c.price_per_day} TND{lang === 'fr' ? '/jour' : '/day'}
                    </option>
                  ))}
                </select>
                <textarea rows={4} placeholder={t.contact.message} value={form.message} onChange={set('message')}
                  style={{ ...inp, resize: 'none' }}
                  onFocus={e=>(e.target.style.borderColor='#E8281E')} onBlur={e=>(e.target.style.borderColor='#e5e5e5')} />

                {error && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 13 }}>
                    ⚠️ {error}
                  </div>
                )}

                <button type="submit" disabled={sending} style={{
                  background: sending ? '#aaa' : '#E8281E', color: '#fff', padding: '14px',
                  borderRadius: 10, fontWeight: 700, fontSize: 15, border: 'none',
                  cursor: sending ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  {sending
                    ? <span style={{ width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />
                    : <>{t.contact.send} <Send size={16} /></>}
                </button>
              </form>
            )}
          </motion.div>

          {/* Contact Info */}
          <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.5, delay:0.1 }}>
            <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 28 }}>{t.contact.ourContact}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 32 }}>
              {contactItems.map(item => (
                <div key={item.label} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <item.icon size={18} style={{ color: '#E8281E' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#aaa', fontWeight: 600, marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ borderRadius: 16, overflow: 'hidden', height: 240, position: 'relative', background: '#f0f0f0' }}>
              {settings?.map_embed_url ? (
                <iframe src={settings.map_embed_url} width="100%" height="100%" style={{ border: 0, display: 'block' }} allowFullScreen loading="lazy" />
              ) : (
                <>
                  <img src="https://framerusercontent.com/images/ql79yPqCxT8tQxgMJxYIsdT0BU.png?width=800" alt="Hammamet"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#fff', borderRadius: 12, padding: '12px 20px', textAlign: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
                      <MapPin size={20} style={{ color: '#E8281E', margin: '0 auto 4px' }} />
                      <p style={{ fontWeight: 700, fontSize: 13 }}>Hammamet, Tunisie</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
      <style>{`
        @media(max-width:768px){div[style*="grid-template-columns:1fr 1fr"]{grid-template-columns:1fr!important;}}
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
