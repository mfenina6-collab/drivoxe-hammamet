'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Car, BookOpen, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';

type Booking = { id: number; name: string; car_name: string; email: string; status: string; created_at: string; };
type CarRow  = { id: number; name: string; available: boolean; price_per_day: number; };

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cars,     setCars]     = useState<CarRow[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(5),
      supabase.from('cars').select('*').order('id'),
    ]).then(([b, c]) => {
      setBookings((b.data ?? []) as Booking[]);
      setCars((c.data ?? []) as CarRow[]);
      setLoading(false);
    });
  }, []);

  const stats = [
    { label: 'Total Cars',        value: cars.length,                           icon: Car,       color: '#3B82F6' },
    { label: 'Available Cars',    value: cars.filter(c => c.available).length,  icon: TrendingUp,color: '#10B981' },
    { label: 'Total Bookings',    value: bookings.length,                       icon: BookOpen,  color: '#E8281E' },
    { label: 'Pending',           value: bookings.filter(b => !b.status || b.status === 'pending').length, icon: Clock, color: '#F59E0B' },
  ];

  const statusColor: Record<string, string> = {
    pending:   '#F59E0B',
    confirmed: '#10B981',
    cancelled: '#EF4444',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: '#555', fontSize: 14, marginTop: 4 }}>Welcome back — here's your overview.</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16 }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14, padding: '20px 22px', display: 'flex', gap: 16, alignItems: 'center',
          }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: s.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <s.icon size={20} style={{ color: s.color }} />
            </div>
            <div>
              {loading
                ? <div style={{ width: 40, height: 24, background: 'rgba(255,255,255,0.06)', borderRadius: 6 }} />
                : <div style={{ color: '#fff', fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{s.value}</div>
              }
              <div style={{ color: '#555', fontSize: 12, marginTop: 4 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent bookings */}
      <div style={{ background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ color: '#fff', fontSize: 15, fontWeight: 600 }}>Recent Bookings</h2>
          <Link href="/dashboard-4187a/bookings" style={{ color: '#E8281E', fontSize: 13, textDecoration: 'none' }}>View all →</Link>
        </div>
        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                {['Customer', 'Car', 'Email', 'Status', 'Date'].map(h => (
                  <th key={h} style={{ padding: '12px 20px', textAlign: 'left', color: '#555', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} style={{ padding: '14px 20px' }}>
                        <div style={{ height: 14, background: 'rgba(255,255,255,0.05)', borderRadius: 4, width: '80%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#444', fontSize: 14 }}>No bookings yet.</td>
                </tr>
              ) : bookings.map(b => (
                <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '14px 20px', color: '#ddd', fontSize: 14, fontWeight: 500 }}>{b.name}</td>
                  <td style={{ padding: '14px 20px', color: '#aaa', fontSize: 13 }}>{b.car_name || '—'}</td>
                  <td style={{ padding: '14px 20px', color: '#666', fontSize: 13 }}>{b.email}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      color: statusColor[b.status ?? 'pending'] ?? '#F59E0B',
                      background: (statusColor[b.status ?? 'pending'] ?? '#F59E0B') + '20',
                    }}>{b.status ?? 'pending'}</span>
                  </td>
                  <td style={{ padding: '14px 20px', color: '#555', fontSize: 12 }}>
                    {b.created_at ? new Date(b.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Link href="/dashboard-4187a/cars" style={{
          background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14,
          padding: '22px', textDecoration: 'none', display: 'flex', gap: 14, alignItems: 'center',
          transition: 'border-color 0.2s',
        }} onMouseEnter={e => (e.currentTarget.style.borderColor = '#E8281E')}
           onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(232,40,30,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Car size={20} style={{ color: '#E8281E' }} />
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>Manage Cars</div>
            <div style={{ color: '#555', fontSize: 12, marginTop: 2 }}>Add, edit or remove vehicles</div>
          </div>
        </Link>
        <Link href="/dashboard-4187a/bookings" style={{
          background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14,
          padding: '22px', textDecoration: 'none', display: 'flex', gap: 14, alignItems: 'center',
          transition: 'border-color 0.2s',
        }} onMouseEnter={e => (e.currentTarget.style.borderColor = '#3B82F6')}
           onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={20} style={{ color: '#3B82F6' }} />
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>Manage Bookings</div>
            <div style={{ color: '#555', fontSize: 12, marginTop: 2 }}>Review and update requests</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
