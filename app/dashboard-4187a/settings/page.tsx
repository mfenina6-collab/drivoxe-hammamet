'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { getSettings, saveSettings, type SiteSettings } from '@/lib/supabase';
import { Save, Phone, Mail, MapPin, Clock, MessageCircle, Map, CheckCircle } from 'lucide-react';

// ─── Field MUST be outside the page component ─────────────
// If defined inside, React recreates it on every render → input loses focus after 1 char
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '11px 14px',
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 8, color: '#fff', fontSize: 14, outline: 'none', fontFamily: 'inherit',
};

function Field({ label, icon: Icon, children }: { label: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#777', fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 }}>
        <Icon size={13} style={{ color: '#E8281E' }} /> {label}
      </label>
      {children}
    </div>
  );
}

export default function AdminSettings() {
  const [form,     setForm]     = useState<SiteSettings>({ whatsapp_number:'', whatsapp_message:'', phone:'', email:'', address:'', hours:'', map_embed_url:'' });
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    getSettings().then(s => { setForm(s); setFetching(false); });
  }, []);

  // Single change handler — no arrow functions inside JSX so no recreations
  const handleChange = (k: keyof SiteSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = '#E8281E');
  const handleBlur  = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    (e.target.style.borderColor = 'rgba(255,255,255,0.1)');

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    try { await saveSettings(form); setSaved(true); setTimeout(() => setSaved(false), 3000); }
    finally { setSaving(false); }
  };

  if (fetching) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:200 }}>
      <div style={{ width:32, height:32, border:'3px solid rgba(232,40,30,0.3)', borderTopColor:'#E8281E', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:28, maxWidth:760 }}>
      <div>
        <h1 style={{ color:'#fff', fontSize:20, fontWeight:700 }}>Site Settings</h1>
        <p style={{ color:'#555', fontSize:13, marginTop:4 }}>Manage WhatsApp, contact info, and map. Changes apply immediately.</p>
      </div>

      {/* WhatsApp */}
      <div style={{ background:'#0D0D0D', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:24 }}>
        <h2 style={{ color:'#fff', fontSize:15, fontWeight:600, marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:'#25D366', display:'inline-block' }} /> WhatsApp Button
        </h2>
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <Field label="WhatsApp Number (no + or spaces)" icon={MessageCircle}>
            <input value={form.whatsapp_number} onChange={handleChange('whatsapp_number')}
              onFocus={handleFocus} onBlur={handleBlur}
              placeholder="21600000000" style={inputStyle} />
            <p style={{ color:'#555', fontSize:11, marginTop:5 }}>Example: 21612345678 (Tunisia +216 12 345 678)</p>
          </Field>
          <Field label="Pre-filled Message" icon={MessageCircle}>
            <textarea value={form.whatsapp_message} onChange={handleChange('whatsapp_message')}
              onFocus={handleFocus} onBlur={handleBlur}
              rows={2} placeholder="Bonjour! Je souhaite louer une voiture."
              style={{ ...inputStyle, resize:'vertical' }} />
          </Field>
          <div style={{ background:'rgba(37,211,102,0.06)', border:'1px solid rgba(37,211,102,0.15)', borderRadius:10, padding:'12px 16px' }}>
            <p style={{ color:'#888', fontSize:12, marginBottom:4 }}>Preview link:</p>
            <a href={`https://wa.me/${form.whatsapp_number}?text=${encodeURIComponent(form.whatsapp_message)}`}
              target="_blank" rel="noopener noreferrer"
              style={{ color:'#25D366', fontSize:12, wordBreak:'break-all', textDecoration:'none' }}>
              https://wa.me/{form.whatsapp_number}
            </a>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div style={{ background:'#0D0D0D', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:24 }}>
        <h2 style={{ color:'#fff', fontSize:15, fontWeight:600, marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:'#E8281E', display:'inline-block' }} /> Contact Information
        </h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <Field label="Phone Number" icon={Phone}>
            <input value={form.phone} onChange={handleChange('phone')}
              onFocus={handleFocus} onBlur={handleBlur}
              placeholder="+216 XX XXX XXX" style={inputStyle} />
          </Field>
          <Field label="Email Address" icon={Mail}>
            <input value={form.email} onChange={handleChange('email')}
              onFocus={handleFocus} onBlur={handleBlur}
              placeholder="info@drivoxe.com" style={inputStyle} />
          </Field>
          <div style={{ gridColumn:'1/-1' }}>
            <Field label="Address" icon={MapPin}>
              <input value={form.address} onChange={handleChange('address')}
                onFocus={handleFocus} onBlur={handleBlur}
                placeholder="Avenue Habib Bourguiba, Hammamet" style={inputStyle} />
            </Field>
          </div>
          <div style={{ gridColumn:'1/-1' }}>
            <Field label="Opening Hours" icon={Clock}>
              <input value={form.hours} onChange={handleChange('hours')}
                onFocus={handleFocus} onBlur={handleBlur}
                placeholder="Lun–Dim: 8h00 – 20h00" style={inputStyle} />
            </Field>
          </div>
        </div>
      </div>

      {/* Map */}
      <div style={{ background:'#0D0D0D', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:24 }}>
        <h2 style={{ color:'#fff', fontSize:15, fontWeight:600, marginBottom:8, display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:'#3B82F6', display:'inline-block' }} /> Google Maps Embed
        </h2>
        <p style={{ color:'#555', fontSize:12, marginBottom:16 }}>
          Google Maps → Share → Embed a map → copy the <strong style={{ color:'#888' }}>src</strong> URL from the iframe.
        </p>
        <Field label="Google Maps Embed URL" icon={Map}>
          <textarea value={form.map_embed_url} onChange={handleChange('map_embed_url')}
            onFocus={handleFocus} onBlur={handleBlur}
            rows={3} placeholder="https://www.google.com/maps/embed?pb=..."
            style={{ ...inputStyle, resize:'vertical' }} />
        </Field>
        {form.map_embed_url && (
          <div style={{ marginTop:12, borderRadius:10, overflow:'hidden', height:180 }}>
            <iframe src={form.map_embed_url} width="100%" height="180" style={{ border:0, display:'block' }} allowFullScreen loading="lazy" />
          </div>
        )}
      </div>

      {/* Save */}
      <button onClick={handleSave} disabled={saving} style={{
        display:'flex', alignItems:'center', justifyContent:'center', gap:10,
        background: saved ? '#10B981' : saving ? '#333' : '#E8281E',
        color:'#fff', border:'none', borderRadius:12, padding:'14px 32px',
        fontWeight:700, fontSize:15, cursor: saving ? 'not-allowed' : 'pointer', transition:'background 0.3s',
      }}>
        {saving ? <><span style={{ width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} /> Saving...</>
          : saved ? <><CheckCircle size={18} /> Saved!</>
          : <><Save size={18} /> Save Settings</>}
      </button>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
