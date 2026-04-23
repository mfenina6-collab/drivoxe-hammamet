'use client';
export const dynamic = 'force-dynamic';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { userSignUp } from '@/lib/supabase';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useLang } from '@/providers/LangContext';

export default function SignupPage() {
  const router = useRouter();
  const { lang } = useLang();
  const [fullName,  setFullName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [showPw,    setShowPw]    = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [success,   setSuccess]   = useState(false);

  const txt = {
    title:    lang === 'fr' ? 'Créer un compte'           : 'Create an Account',
    sub:      lang === 'fr' ? 'Réservez plus vite avec votre compte Drivoxe' : 'Book faster with your Drivoxe account',
    name:     lang === 'fr' ? 'Nom complet'               : 'Full Name',
    email:    lang === 'fr' ? 'Adresse e-mail'            : 'Email Address',
    pw:       lang === 'fr' ? 'Mot de passe'              : 'Password',
    btn:      lang === 'fr' ? 'Créer mon compte'          : 'Create Account',
    login:    lang === 'fr' ? 'Déjà un compte ?'          : 'Already have an account?',
    loginLink:lang === 'fr' ? 'Se connecter'              : 'Sign in',
    successTitle: lang === 'fr' ? 'Compte créé !' : 'Account Created!',
    successSub:   lang === 'fr' ? 'Vérifiez votre e-mail pour confirmer votre compte.' : 'Check your email to confirm your account.',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError(lang === 'fr' ? 'Mot de passe trop court (6 caractères min)' : 'Password too short (min 6 chars)'); return; }
    setLoading(true); setError('');
    try {
      await userSignUp(email, password, fullName);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong');
    } finally { setLoading(false); }
  };

  const inp: React.CSSProperties = {
    width:'100%', padding:'12px 16px',
    background:'#F9F9F9', border:'1.5px solid #E5E5E5',
    borderRadius:10, fontSize:14, outline:'none', color:'#111',
    transition:'border-color 0.2s',
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#F9F9F9', padding:24, paddingTop:100 }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        {/* Card */}
        <div style={{ background:'#fff', borderRadius:20, padding:'40px 36px', boxShadow:'0 4px 40px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign:'center', marginBottom:32 }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, letterSpacing:1, marginBottom:10 }}>
              DRIVOXE<span style={{ color:'#E8281E' }}>.</span>
            </div>
            <h1 style={{ fontSize:20, fontWeight:700, marginBottom:6 }}>{txt.title}</h1>
            <p style={{ color:'#999', fontSize:13 }}>{txt.sub}</p>
          </div>

          {success ? (
            <div style={{ textAlign:'center', padding:'20px 0' }}>
              <div style={{ fontSize:48, marginBottom:16 }}>✅</div>
              <h2 style={{ fontSize:18, fontWeight:700, marginBottom:8 }}>{txt.successTitle}</h2>
              <p style={{ color:'#888', fontSize:14, marginBottom:24 }}>{txt.successSub}</p>
              <Link href="/account" style={{ background:'#E8281E', color:'#fff', padding:'12px 28px', borderRadius:10, fontWeight:600, textDecoration:'none', fontSize:14 }}>
                {txt.loginLink}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase', color:'#999', marginBottom:6 }}>{txt.name}</label>
                <input required value={fullName} onChange={e => setFullName(e.target.value)}
                  placeholder="Mehrez Fenina" style={inp}
                  onFocus={e => (e.target.style.borderColor = '#E8281E')}
                  onBlur={e  => (e.target.style.borderColor = '#E5E5E5')} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase', color:'#999', marginBottom:6 }}>{txt.email}</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@email.com" style={inp}
                  onFocus={e => (e.target.style.borderColor = '#E8281E')}
                  onBlur={e  => (e.target.style.borderColor = '#E5E5E5')} />
              </div>
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase', color:'#999', marginBottom:6 }}>{txt.pw}</label>
                <div style={{ position:'relative' }}>
                  <input required type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••" style={{ ...inp, paddingRight:42 }}
                    onFocus={e => (e.target.style.borderColor = '#E8281E')}
                    onBlur={e  => (e.target.style.borderColor = '#E5E5E5')} />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#aaa', padding:0 }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ background:'#FEF2F2', border:'1px solid rgba(232,40,30,0.2)', borderRadius:8, padding:'10px 14px', color:'#E8281E', fontSize:13 }}>
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading} style={{
                marginTop:6, background: loading ? '#aaa' : '#E8281E', color:'#fff',
                border:'none', borderRadius:10, padding:'13px', fontWeight:700, fontSize:15,
                cursor: loading ? 'not-allowed' : 'pointer',
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              }}>
                {loading
                  ? <span style={{ width:18, height:18, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />
                  : <><UserPlus size={16} /> {txt.btn}</>}
              </button>
            </form>
          )}

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#aaa' }}>
            {txt.login}{' '}
            <Link href="/account" style={{ color:'#E8281E', fontWeight:600, textDecoration:'none' }}>{txt.loginLink}</Link>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
