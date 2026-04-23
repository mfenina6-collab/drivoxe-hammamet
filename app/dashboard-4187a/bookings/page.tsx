'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { supabase, updateBookingStatus, deleteBooking, type Booking } from '@/lib/supabase';
import { Search, ChevronDown, Trash2 } from 'lucide-react';

const STATUS_OPTIONS = ['pending', 'confirmed', 'cancelled'];
const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  pending:   { bg: 'rgba(245,158,11,0.15)',  color: '#F59E0B' },
  confirmed: { bg: 'rgba(16,185,129,0.15)',  color: '#10B981' },
  cancelled: { bg: 'rgba(239,68,68,0.15)',   color: '#EF4444' },
};

export default function AdminBookings() {
  const [bookings,       setBookings]       = useState<Booking[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState('');
  const [filter,         setFilter]         = useState('all');
  const [expanded,       setExpanded]       = useState<number | null>(null);
  const [deleteConfirm,  setDeleteConfirm]  = useState<number | null>(null);

  const load = async () => {
    const { data } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
    setBookings((data ?? []) as Booking[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handleStatus = async (id: number, status: string) => {
    await updateBookingStatus(id, status);
    await load();
  };

  const handleDelete = async (id: number) => {
    await deleteBooking(id);
    setDeleteConfirm(null);
    setExpanded(null);
    await load();
  };

  const filtered = bookings.filter(b => {
    const matchFilter = filter === 'all' || (b.status ?? 'pending') === filter;
    const matchSearch = search === '' ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.email.toLowerCase().includes(search.toLowerCase()) ||
      (b.car_name ?? '').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const counts = {
    all:       bookings.length,
    pending:   bookings.filter(b => !b.status || b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
      <div>
        <h1 style={{ color:'#fff', fontSize:20, fontWeight:700 }}>Bookings</h1>
        <p style={{ color:'#555', fontSize:13, marginTop:4 }}>{bookings.length} total requests</p>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:12, alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          {(['all', ...STATUS_OPTIONS] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding:'7px 16px', borderRadius:20, border:'1px solid',
              borderColor: filter === f ? '#E8281E' : 'rgba(255,255,255,0.08)',
              background: filter === f ? 'rgba(232,40,30,0.15)' : 'transparent',
              color: filter === f ? '#E8281E' : '#666',
              fontWeight: filter === f ? 700 : 400, fontSize:13, cursor:'pointer',
              display:'flex', alignItems:'center', gap:6,
            }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span style={{ background: filter === f ? '#E8281E' : 'rgba(255,255,255,0.08)', color: filter === f ? '#fff' : '#555', borderRadius:10, padding:'1px 7px', fontSize:11, fontWeight:700 }}>
                {counts[f as keyof typeof counts]}
              </span>
            </button>
          ))}
        </div>
        <div style={{ position:'relative' }}>
          <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#555' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, email, car..."
            style={{ paddingLeft:34, paddingRight:14, paddingTop:9, paddingBottom:9, background:'#0D0D0D', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, color:'#ddd', fontSize:13, outline:'none', width:240 }} />
        </div>
      </div>

      {/* List */}
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {loading ? [...Array(4)].map((_, i) => (
          <div key={i} style={{ height:72, background:'#0D0D0D', borderRadius:12, border:'1px solid rgba(255,255,255,0.06)' }} />
        )) : filtered.length === 0 ? (
          <div style={{ padding:48, textAlign:'center', color:'#444', background:'#0D0D0D', borderRadius:14, border:'1px solid rgba(255,255,255,0.06)' }}>
            No bookings found.
          </div>
        ) : filtered.map(b => {
          const status = b.status ?? 'pending';
          const sc = STATUS_COLORS[status] ?? STATUS_COLORS.pending;
          const isOpen = expanded === b.id;
          return (
            <div key={b.id} style={{ background:'#0D0D0D', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden' }}>
              {/* Row */}
              <div style={{ padding:'16px 20px', display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
                {/* Click name area to expand */}
                <div style={{ flex:1, minWidth:140, cursor:'pointer' }} onClick={() => setExpanded(isOpen ? null : (b.id ?? null))}>
                  <div style={{ color:'#ddd', fontWeight:600, fontSize:14 }}>{b.name}</div>
                  <div style={{ color:'#555', fontSize:12, marginTop:2 }}>{b.email}</div>
                </div>
                <div style={{ color:'#888', fontSize:13, minWidth:140 }}>{b.car_name || 'No car selected'}</div>
                <div style={{ color:'#555', fontSize:12, minWidth:90 }}>{b.created_at ? new Date(b.created_at).toLocaleDateString() : '—'}</div>
                <span style={{ padding:'4px 12px', borderRadius:20, fontSize:11, fontWeight:700, background:sc.bg, color:sc.color, minWidth:80, textAlign:'center' }}>
                  {status}
                </span>

                {/* Delete button */}
                <button
                  onClick={e => { e.stopPropagation(); setDeleteConfirm(b.id ?? null); }}
                  title="Delete booking"
                  style={{ width:32, height:32, borderRadius:8, background:'rgba(239,68,68,0.12)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#EF4444', flexShrink:0, transition:'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.25)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.12)')}>
                  <Trash2 size={14} />
                </button>

                <ChevronDown size={16} onClick={() => setExpanded(isOpen ? null : (b.id ?? null))}
                  style={{ color:'#555', transform: isOpen ? 'rotate(180deg)' : 'none', transition:'transform 0.2s', cursor:'pointer', flexShrink:0 }} />
              </div>

              {/* Expanded */}
              {isOpen && (
                <div style={{ padding:'0 20px 20px', borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ paddingTop:16, display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <div>
                      <div style={{ color:'#555', fontSize:11, fontWeight:700, letterSpacing:1.2, textTransform:'uppercase', marginBottom:4 }}>Phone</div>
                      <div style={{ color:'#aaa', fontSize:14 }}>{b.phone || '—'}</div>
                    </div>
                    <div>
                      <div style={{ color:'#555', fontSize:11, fontWeight:700, letterSpacing:1.2, textTransform:'uppercase', marginBottom:4 }}>Car Requested</div>
                      <div style={{ color:'#aaa', fontSize:14 }}>{b.car_name || '—'}</div>
                    </div>
                    <div style={{ gridColumn:'1/-1' }}>
                      <div style={{ color:'#555', fontSize:11, fontWeight:700, letterSpacing:1.2, textTransform:'uppercase', marginBottom:4 }}>Message</div>
                      <div style={{ color:'#aaa', fontSize:14, lineHeight:1.6, background:'rgba(255,255,255,0.03)', padding:'10px 14px', borderRadius:8 }}>{b.message || '—'}</div>
                    </div>
                    <div style={{ gridColumn:'1/-1' }}>
                      <div style={{ color:'#555', fontSize:11, fontWeight:700, letterSpacing:1.2, textTransform:'uppercase', marginBottom:8 }}>Update Status</div>
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        {STATUS_OPTIONS.map(s => {
                          const c = STATUS_COLORS[s];
                          return (
                            <button key={s} onClick={() => handleStatus(b.id!, s)} style={{
                              padding:'7px 18px', borderRadius:8, border:'1.5px solid',
                              borderColor: status === s ? c.color : 'rgba(255,255,255,0.08)',
                              background: status === s ? c.bg : 'transparent',
                              color: status === s ? c.color : '#666',
                              fontWeight:600, fontSize:13, cursor:'pointer', transition:'all 0.15s',
                            }}>
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.8)', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#111', border:'1px solid rgba(239,68,68,0.3)', borderRadius:16, padding:32, maxWidth:360, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:36, marginBottom:16 }}>🗑️</div>
            <h3 style={{ color:'#fff', fontSize:18, fontWeight:700, marginBottom:8 }}>Delete this booking?</h3>
            <p style={{ color:'#666', fontSize:14, marginBottom:24 }}>This action cannot be undone.</p>
            <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
              <button onClick={() => setDeleteConfirm(null)}
                style={{ padding:'10px 24px', borderRadius:8, background:'#1a1a1a', border:'1px solid rgba(255,255,255,0.1)', color:'#aaa', cursor:'pointer', fontWeight:600 }}>
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm)}
                style={{ padding:'10px 24px', borderRadius:8, background:'#EF4444', border:'none', color:'#fff', cursor:'pointer', fontWeight:700 }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
