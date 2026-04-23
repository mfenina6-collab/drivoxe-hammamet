'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { userSignIn, userSignOut, getUserSession } from '@/lib/supabase';
import { Eye, EyeOff, LogIn, LogOut, Car, Clock } from 'lucide-react';
import { useLang } from '@/providers/LangContext';

type BookingRow = { id: number; car_name: string; status: string; created_at: string; message: string; };

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  pending:   { bg: '#FEF3C7', color: '#D97706' },
  confirmed: { bg: '#D1FAE5', color: '#059669' },
  cancelled: { bg: '#FEE2E2', color: '#DC2626' },
};

export default function AccountPage() {
  const { lang } = useLang();
  const [session,   setSession]   = useState<any>(null);
  const [bookings,  setBookings]  = useState<BookingRow[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [showPw,    setShowPw]    = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error,     setError]     = useState('');

  const txt = {
    title:      lang === 'fr' ? 'Mon Compte'                   : 'My Account',
    loginTitle: lang === 'fr' ? 'Se connecter'                 : 'Sign In',
    loginSub:   lang === 'fr' ? 'Accédez à vos réservations'   : 'Access your bookings',
    email:      lang === 'fr' ? 'E-mail'                       : 'Email',
    pw:         lang === 'fr' ? 'Mot de passe'                 : 'Password',
    signIn:     lang === 'fr' ? 'Se connecter'                 : 'Sign In',
    signOut:    lang === 'fr' ? 'Se déconnecter'               : 'Sign Out',
    noAccount:  lang === 'fr' ? 'Pas encore de compte ?'       : "Don't have an account?",
    signup:     lang === 'fr' ? 'Créer un compte'              : 'Sign Up',
    myBookings: lang === 'fr' ? 'Mes Réservations'             : 'My Bookings',
    noBookings: lang === 'fr' ? 'Aucune réservation pour le moment.' : 'No bookings yet.',
    bookNow:    lang === 'fr' ? 'Réserver une voiture'         : 'Book a Car',
    welcome:    lang === 'fr' ? 'Bonjour'                      : 'Hello',
  };

  // Fetch via server API route — bypasses RLS completely
  const fetchBookings = async (_userId: string, userEmail: string) => {
    try {
      const res = await fetch(`/api/bookings?email=${encodeURIComponent(userEmail)}`);
      const json = await res.json();
      if (json.error) console.error('Bookings fetch error:', json.error);
      setBookings((json.data ?? []) as BookingRow[]);
    } catch (err) {
      console.error('Bookings fetch error:', err);
      setBookings([]);
    }
  };

  useEffect(() => {
    getUserSession().then(async s => {
      setSession(s);
      if (s?.user) {
        await fetchBookings(s.user.id, s.user.email ?? '');
      }
      setLoading(false);
    });
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setError('');
    try {
      const data = await userSignIn(email, password);
      setSession(data.session);
      const userId    = data.session?.user?.id ?? '';
      const userEmail = data.session?.user?.email ?? email;
      await fetchBookings(userId, userEmail);
    } catch {
      setError(lang === 'fr' ? 'Email ou mot de passe incorrect.' : 'Incorrect email or password.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await userSignOut();
    setSession(null);
    setBookings([]);
  };

  const inp: React.CSSProperties = {
    width: '100%', padding: '12px 16px',
    background: '#F9F9F9', border: '1.5px solid #E5E5E5',
    borderRadius: 10, fontSize: 14, outline: 'none', color: '#111',
    transition: 'border-color 0.2s',
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 68 }}>
      <div style={{ width: 36, height: 36, border: '3px solid rgba(232,40,30,0.2)', borderTopColor: '#E8281E', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  // ── Logged in ────────────────────────────────────────────────
  if (session) {
    const userName = session.user?.user_metadata?.full_name || session.user?.email?.split('@')[0] || 'User';
    return (
      <div style={{ minHeight: '100vh', background: '#F9F9F9', paddingTop: 88, paddingBottom: 60 }}>
        <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px' }}>

          {/* Profile card */}
          <div style={{ background: '#fff', borderRadius: 20, padding: '28px 32px', boxShadow: '0 2px 20px rgba(0,0,0,0.06)', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#E8281E', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 20 }}>
                {userName[0].toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{txt.welcome}, {userName}!</div>
                <div style={{ color: '#999', fontSize: 13, marginTop: 2 }}>{session.user?.email}</div>
              </div>
            </div>
            <button onClick={handleSignOut} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#F3F4F6', border: 'none', borderRadius: 10, padding: '10px 18px', fontWeight: 600, fontSize: 14, cursor: 'pointer', color: '#555' }}>
              <LogOut size={16} /> {txt.signOut}
            </button>
          </div>

          {/* Bookings */}
          <div style={{ background: '#fff', borderRadius: 20, padding: '28px 32px', boxShadow: '0 2px 20px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Car size={18} style={{ color: '#E8281E' }} /> {txt.myBookings}
            </h2>
            {bookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>
                <Car size={40} style={{ opacity: 0.2, margin: '0 auto 16px', display: 'block' }} />
                <p style={{ marginBottom: 20 }}>{txt.noBookings}</p>
                <Link href="/cars" style={{ background: '#E8281E', color: '#fff', padding: '11px 24px', borderRadius: 10, fontWeight: 600, textDecoration: 'none', fontSize: 14 }}>
                  {txt.bookNow}
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bookings.map(b => {
                  const sc = STATUS_COLORS[b.status ?? 'pending'] ?? STATUS_COLORS.pending;
                  return (
                    <div key={b.id} style={{ border: '1px solid #F0F0F0', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15 }}>{b.car_name || (lang === 'fr' ? 'Voiture non spécifiée' : 'Car not specified')}</div>
                        <div style={{ color: '#aaa', fontSize: 12, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Clock size={11} /> {b.created_at ? new Date(b.created_at).toLocaleDateString() : '—'}
                        </div>
                      </div>
                      <span style={{ padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: sc.bg, color: sc.color }}>
                        {b.status ?? 'pending'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Login view ───────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9F9F9', padding: 24, paddingTop: 100 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: '40px 36px', boxShadow: '0 4px 40px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 26, letterSpacing: 1, marginBottom: 10 }}>
              DRIVOXE<span style={{ color: '#E8281E' }}>.</span>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>{txt.loginTitle}</h1>
            <p style={{ color: '#999', fontSize: 13 }}>{txt.loginSub}</p>
          </div>
          <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#999', marginBottom: 6 }}>{txt.email}</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" style={inp}
                onFocus={e => (e.target.style.borderColor = '#E8281E')} onBlur={e => (e.target.style.borderColor = '#E5E5E5')} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#999', marginBottom: 6 }}>{txt.pw}</label>
              <div style={{ position: 'relative' }}>
                <input required type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ ...inp, paddingRight: 42 }}
                  onFocus={e => (e.target.style.borderColor = '#E8281E')} onBlur={e => (e.target.style.borderColor = '#E5E5E5')} />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 0 }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && (
              <div style={{ background: '#FEF2F2', border: '1px solid rgba(232,40,30,0.2)', borderRadius: 8, padding: '10px 14px', color: '#E8281E', fontSize: 13 }}>
                {error}
              </div>
            )}
            <button type="submit" disabled={signingIn} style={{ marginTop: 6, background: signingIn ? '#aaa' : '#E8281E', color: '#fff', border: 'none', borderRadius: 10, padding: '13px', fontWeight: 700, fontSize: 15, cursor: signingIn ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {signingIn
                ? <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                : <><LogIn size={16} /> {txt.signIn}</>}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#aaa' }}>
            {txt.noAccount}{' '}
            <Link href="/signup" style={{ color: '#E8281E', fontWeight: 600, textDecoration: 'none' }}>{txt.signup}</Link>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
