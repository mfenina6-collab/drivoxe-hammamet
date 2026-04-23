'use client';
import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Minimize2 } from 'lucide-react';
import { supabase, getUserSession } from '@/lib/supabase';

type Message = {
  id: number;
  session_id: string;
  sender: 'client' | 'admin';
  text: string;
  created_at: string;
  read: boolean;
};

// Generate or retrieve a persistent session ID for guest users
function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('drivoxe_chat_id');
  if (!id) {
    id = 'guest_' + Math.random().toString(36).slice(2) + Date.now();
    localStorage.setItem('drivoxe_chat_id', id);
  }
  return id;
}

export default function LiveChatWidget() {
  const [open,       setOpen]       = useState(false);
  const [messages,   setMessages]   = useState<Message[]>([]);
  const [input,      setInput]      = useState('');
  const [sending,    setSending]    = useState(false);
  const [sessionId,  setSessionId]  = useState('');
  const [userEmail,  setUserEmail]  = useState('');
  const [userName,   setUserName]   = useState('');
  const [unread,     setUnread]     = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Init session ID and user info
  useEffect(() => {
    const sid = getSessionId();
    setSessionId(sid);
    getUserSession().then(s => {
      if (s?.user) {
        setUserEmail(s.user.email ?? '');
        setUserName(s.user.user_metadata?.full_name ?? s.user.email?.split('@')[0] ?? 'User');
        // Use user ID as session ID for logged-in users so admin can identify them
        const loggedId = 'user_' + s.user.id.slice(0, 8);
        localStorage.setItem('drivoxe_chat_id', loggedId);
        setSessionId(loggedId);
      }
    });
  }, []);

  // Load messages and subscribe to real-time updates
  useEffect(() => {
    if (!sessionId) return;

    // Initial load
    supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .then(({ data }) => setMessages((data ?? []) as Message[]));

    // Real-time subscription
    const channel = supabase
      .channel(`chat_${sessionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `session_id=eq.${sessionId}`,
      }, (payload) => {
        const msg = payload.new as Message;
        setMessages(prev => [...prev, msg]);
        if (!open && msg.sender === 'admin') {
          setUnread(n => n + 1);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [sessionId, open]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Clear unread when opened
  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  const sendMessage = async () => {
    if (!input.trim() || !sessionId) return;
    setSending(true);
    const text = input.trim();
    setInput('');

    await supabase.from('chat_messages').insert([{
      session_id: sessionId,
      sender: 'client',
      text,
      client_email: userEmail || null,
      client_name: userName || 'Guest',
      read: false,
    }]);

    setSending(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <>
      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 96, right: 24, zIndex: 1000,
          width: 340, height: 480,
          background: '#fff', borderRadius: 20,
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden', border: '1px solid #f0f0f0',
          animation: 'chatIn 0.25s ease',
        }}>
          {/* Header */}
          <div style={{ background: '#E8281E', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageCircle size={18} color="white" />
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>Drivoxe Support</div>
                <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                  Online
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, padding: 6, cursor: 'pointer', color: '#fff', display: 'flex' }}>
              <Minimize2 size={16} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', padding: '30px 0', color: '#aaa' }}>
                <MessageCircle size={32} style={{ opacity: 0.2, margin: '0 auto 10px', display: 'block' }} />
                <p style={{ fontSize: 13 }}>👋 Hello! How can we help you today?</p>
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'client' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '80%', padding: '10px 14px', borderRadius: msg.sender === 'client' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: msg.sender === 'client' ? '#E8281E' : '#F3F4F6',
                  color: msg.sender === 'client' ? '#fff' : '#111',
                  fontSize: 13, lineHeight: 1.5,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                }}>
                  {msg.text}
                  <div style={{ fontSize: 10, opacity: 0.6, marginTop: 4, textAlign: 'right' }}>
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type a message..."
              rows={1}
              style={{
                flex: 1, padding: '10px 14px', border: '1.5px solid #e5e5e5',
                borderRadius: 12, fontSize: 13, outline: 'none', resize: 'none',
                fontFamily: 'inherit', lineHeight: 1.4, maxHeight: 80, overflowY: 'auto',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.target.style.borderColor = '#E8281E')}
              onBlur={e  => (e.target.style.borderColor = '#e5e5e5')}
            />
            <button onClick={sendMessage} disabled={!input.trim() || sending} style={{
              width: 38, height: 38, borderRadius: '50%', border: 'none',
              background: input.trim() ? '#E8281E' : '#e5e5e5',
              cursor: input.trim() ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, transition: 'background 0.2s',
            }}>
              <Send size={15} color={input.trim() ? '#fff' : '#aaa'} />
            </button>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Live Chat"
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1000,
          width: 56, height: 56, borderRadius: '50%', border: 'none',
          background: '#E8281E', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(232,40,30,0.4)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1.1)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(232,40,30,0.55)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
          (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(232,40,30,0.4)';
        }}
      >
        {open ? <X size={22} color="white" /> : <MessageCircle size={24} color="white" />}
        {!open && unread > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#0A0A0A', color: '#fff',
            width: 20, height: 20, borderRadius: '50%',
            fontSize: 11, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #fff',
          }}>{unread}</span>
        )}
        {/* Pulse ring */}
        {!open && (
          <span style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '3px solid #E8281E',
            animation: 'chat-pulse 2s ease-out infinite', opacity: 0,
          }} />
        )}
      </button>

      <style>{`
        @keyframes chat-pulse {
          0%   { transform: scale(1);   opacity: 0.6; }
          70%  { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes chatIn {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </>
  );
}
