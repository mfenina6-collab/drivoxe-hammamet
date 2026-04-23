'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Send, MessageCircle, User } from 'lucide-react';

type Message = {
  id: number;
  session_id: string;
  sender: 'client' | 'admin';
  text: string;
  created_at: string;
  client_email?: string;
  client_name?: string;
  read: boolean;
};

type Conversation = {
  session_id: string;
  client_name: string;
  client_email: string;
  last_message: string;
  last_time: string;
  unread: number;
};

export default function AdminChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages,      setMessages]      = useState<Message[]>([]);
  const [input,         setInput]         = useState('');
  const [sending,       setSending]       = useState(false);
  const [loading,       setLoading]       = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load all conversations (grouped by session_id)
  const loadConversations = async () => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (!data) { setLoading(false); return; }

    // Group by session_id, keep latest message per session
    const map = new Map<string, Conversation>();
    for (const msg of data as Message[]) {
      if (!map.has(msg.session_id)) {
        map.set(msg.session_id, {
          session_id:   msg.session_id,
          client_name:  msg.client_name  || 'Guest',
          client_email: msg.client_email || '',
          last_message: msg.text,
          last_time:    msg.created_at,
          unread: 0,
        });
      }
      // Count unread client messages
      if (msg.sender === 'client' && !msg.read) {
        const conv = map.get(msg.session_id)!;
        conv.unread++;
        map.set(msg.session_id, conv);
      }
    }
    setConversations(Array.from(map.values()));
    setLoading(false);
  };

  // Load messages for active session
  const loadMessages = async (sessionId: string) => {
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    setMessages((data ?? []) as Message[]);

    // Mark as read
    await supabase
      .from('chat_messages')
      .update({ read: true })
      .eq('session_id', sessionId)
      .eq('sender', 'client');
  };

  useEffect(() => { loadConversations(); }, []);

  // Real-time: new messages from any client
  useEffect(() => {
    const channel = supabase
      .channel('admin_chat_all')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
      }, (payload) => {
        const msg = payload.new as Message;
        // Update conversations list
        setConversations(prev => {
          const existing = prev.find(c => c.session_id === msg.session_id);
          if (existing) {
            return prev.map(c => c.session_id === msg.session_id
              ? { ...c, last_message: msg.text, last_time: msg.created_at, unread: msg.sender === 'client' && msg.session_id !== activeSession ? c.unread + 1 : c.unread }
              : c
            );
          }
          return [{
            session_id: msg.session_id,
            client_name: msg.client_name || 'Guest',
            client_email: msg.client_email || '',
            last_message: msg.text,
            last_time: msg.created_at,
            unread: msg.sender === 'client' ? 1 : 0,
          }, ...prev];
        });
        // If this session is open, append message
        if (msg.session_id === activeSession) {
          setMessages(prev => [...prev, msg]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [activeSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const openConversation = (sessionId: string) => {
    setActiveSession(sessionId);
    loadMessages(sessionId);
    // Clear unread count
    setConversations(prev => prev.map(c => c.session_id === sessionId ? { ...c, unread: 0 } : c));
  };

  const sendReply = async () => {
    if (!input.trim() || !activeSession) return;
    setSending(true);
    const text = input.trim();
    setInput('');
    await supabase.from('chat_messages').insert([{
      session_id: activeSession,
      sender: 'admin',
      text,
      read: false,
    }]);
    setSending(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); }
  };

  const activeConv = conversations.find(c => c.session_id === activeSession);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 116px)', gap: 0, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)' }}>

      {/* Sidebar — conversation list */}
      <div style={{ width: 280, background: '#0D0D0D', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h2 style={{ color: '#fff', fontSize: 15, fontWeight: 700 }}>Live Chat</h2>
          <p style={{ color: '#555', fontSize: 12, marginTop: 2 }}>{conversations.length} conversations</p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ height: 12, background: 'rgba(255,255,255,0.06)', borderRadius: 6, marginBottom: 8, width: '60%' }} />
                <div style={{ height: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 6, width: '80%' }} />
              </div>
            ))
          ) : conversations.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#444' }}>
              <MessageCircle size={32} style={{ opacity: 0.2, margin: '0 auto 12px', display: 'block' }} />
              <p style={{ fontSize: 13 }}>No conversations yet</p>
            </div>
          ) : conversations.map(conv => (
            <div
              key={conv.session_id}
              onClick={() => openConversation(conv.session_id)}
              style={{
                padding: '14px 20px', cursor: 'pointer',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                background: activeSession === conv.session_id ? 'rgba(232,40,30,0.12)' : 'transparent',
                borderLeft: activeSession === conv.session_id ? '3px solid #E8281E' : '3px solid transparent',
                transition: 'background 0.15s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#E8281E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                    {(conv.client_name || 'G')[0].toUpperCase()}
                  </div>
                  <span style={{ color: '#ddd', fontSize: 13, fontWeight: 600 }}>{conv.client_name}</span>
                </div>
                {conv.unread > 0 && (
                  <span style={{ background: '#E8281E', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 10, fontWeight: 700 }}>{conv.unread}</span>
                )}
              </div>
              <p style={{ color: '#666', fontSize: 11, marginLeft: 36, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {conv.last_message}
              </p>
              {conv.client_email && (
                <p style={{ color: '#444', fontSize: 10, marginLeft: 36, marginTop: 2 }}>{conv.client_email}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#111' }}>
        {!activeSession ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333' }}>
            <div style={{ textAlign: 'center' }}>
              <MessageCircle size={48} style={{ opacity: 0.15, margin: '0 auto 16px', display: 'block' }} />
              <p style={{ fontSize: 14 }}>Select a conversation to start replying</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div style={{ padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#E8281E', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>
                {(activeConv?.client_name || 'G')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{activeConv?.client_name || 'Guest'}</div>
                {activeConv?.client_email && <div style={{ color: '#555', fontSize: 12 }}>{activeConv.client_email}</div>}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'admin' ? 'flex-end' : 'flex-start' }}>
                  {msg.sender === 'client' && (
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 8, flexShrink: 0, alignSelf: 'flex-end' }}>
                      <User size={14} style={{ color: '#888' }} />
                    </div>
                  )}
                  <div style={{
                    maxWidth: '70%', padding: '10px 14px',
                    borderRadius: msg.sender === 'admin' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    background: msg.sender === 'admin' ? '#E8281E' : 'rgba(255,255,255,0.07)',
                    color: msg.sender === 'admin' ? '#fff' : '#ddd',
                    fontSize: 13, lineHeight: 1.5,
                  }}>
                    {msg.text}
                    <div style={{ fontSize: 10, opacity: 0.5, marginTop: 4, textAlign: 'right' }}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Reply input */}
            <div style={{ padding: '14px 24px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Type your reply... (Enter to send)"
                rows={1}
                style={{
                  flex: 1, padding: '11px 16px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12, color: '#fff', fontSize: 13, outline: 'none',
                  resize: 'none', fontFamily: 'inherit', lineHeight: 1.4, maxHeight: 100,
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = '#E8281E')}
                onBlur={e  => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
              />
              <button onClick={sendReply} disabled={!input.trim() || sending} style={{
                width: 42, height: 42, borderRadius: '50%', border: 'none',
                background: input.trim() ? '#E8281E' : 'rgba(255,255,255,0.08)',
                cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background 0.2s',
              }}>
                <Send size={16} color={input.trim() ? '#fff' : '#555'} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
