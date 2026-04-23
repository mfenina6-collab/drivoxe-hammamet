'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { getAllUsers, setUserRole, type UserProfile } from '@/lib/supabase';
import { Shield, User, Search, RefreshCw } from 'lucide-react';

export default function AdminUsers() {
  const [users,   setUsers]   = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [saving,  setSaving]  = useState<string | null>(null); // userId being saved
  const [error,   setError]   = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load users. Make sure the user_profiles_view exists in Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRoleChange = async (userId: string, newRole: 'admin' | 'client') => {
    setSaving(userId);
    try {
      await setUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (e: any) {
      setError(e?.message ?? 'Failed to update role.');
    } finally {
      setSaving(null);
    }
  };

  const filtered = users.filter(u =>
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const admins  = filtered.filter(u => u.role === 'admin').length;
  const clients = filtered.filter(u => u.role !== 'admin').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>Users</h1>
          <p style={{ color: '#555', fontSize: 13, marginTop: 4 }}>{users.length} registered accounts — {admins} admin{admins !== 1 ? 's' : ''}, {clients} client{clients !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={load} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '9px 16px', color: '#aaa', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '14px 18px', color: '#EF4444', fontSize: 13 }}>
          ⚠️ {error}
          <div style={{ marginTop: 8, color: '#888', fontSize: 12 }}>
            Make sure you have run the SQL from the README to create the <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 6px', borderRadius: 4 }}>user_profiles_view</code> and <code style={{ background: 'rgba(255,255,255,0.08)', padding: '1px 6px', borderRadius: 4 }}>user_roles</code> table.
          </div>
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 320 }}>
        <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#555' }} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          style={{ paddingLeft: 34, paddingRight: 14, paddingTop: 10, paddingBottom: 10, background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#ddd', fontSize: 13, outline: 'none', width: '100%' }} />
      </div>

      {/* Table */}
      <div style={{ background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['User', 'Email', 'Joined', 'Bookings', 'Role', 'Change Role'].map(h => (
                  <th key={h} style={{ padding: '12px 18px', textAlign: 'left', color: '#555', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(6)].map((_, j) => (
                    <td key={j} style={{ padding: '14px 18px' }}>
                      <div style={{ height: 14, background: 'rgba(255,255,255,0.04)', borderRadius: 4, width: j === 0 ? '60%' : '80%' }} />
                    </td>
                  ))}
                </tr>
              )) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 48, textAlign: 'center', color: '#444', fontSize: 14 }}>
                    {users.length === 0 ? 'No users found. Run the SQL setup first.' : `No users matching "${search}"`}
                  </td>
                </tr>
              ) : filtered.map(user => {
                const isAdminUser = user.role === 'admin';
                return (
                  <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

                    {/* Name */}
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: isAdminUser ? 'rgba(232,40,30,0.2)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {isAdminUser
                            ? <Shield size={15} style={{ color: '#E8281E' }} />
                            : <User size={15} style={{ color: '#666' }} />
                          }
                        </div>
                        <span style={{ color: '#ddd', fontSize: 14, fontWeight: 500 }}>
                          {user.full_name || 'No name'}
                        </span>
                      </div>
                    </td>

                    {/* Email */}
                    <td style={{ padding: '14px 18px', color: '#888', fontSize: 13 }}>{user.email}</td>

                    {/* Joined */}
                    <td style={{ padding: '14px 18px', color: '#555', fontSize: 12 }}>
                      {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                    </td>

                    {/* Bookings count */}
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{ color: '#888', fontSize: 13 }}>{user.bookings_count ?? 0}</span>
                    </td>

                    {/* Role badge */}
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{
                        padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                        background: isAdminUser ? 'rgba(232,40,30,0.15)' : 'rgba(255,255,255,0.05)',
                        color: isAdminUser ? '#E8281E' : '#666',
                      }}>
                        {isAdminUser ? '👑 Admin' : '👤 Client'}
                      </span>
                    </td>

                    {/* Role toggle */}
                    <td style={{ padding: '14px 18px' }}>
                      {saving === user.id ? (
                        <div style={{ width: 18, height: 18, border: '2px solid rgba(232,40,30,0.3)', borderTopColor: '#E8281E', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      ) : (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={() => handleRoleChange(user.id, 'admin')}
                            disabled={isAdminUser}
                            style={{
                              padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: isAdminUser ? 'default' : 'pointer', border: '1.5px solid',
                              borderColor: isAdminUser ? 'rgba(232,40,30,0.3)' : 'rgba(232,40,30,0.5)',
                              background: isAdminUser ? 'rgba(232,40,30,0.1)' : 'transparent',
                              color: isAdminUser ? '#E8281E' : '#888',
                              transition: 'all 0.15s',
                            }}
                          >Admin</button>
                          <button
                            onClick={() => handleRoleChange(user.id, 'client')}
                            disabled={!isAdminUser}
                            style={{
                              padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: !isAdminUser ? 'default' : 'pointer', border: '1.5px solid',
                              borderColor: !isAdminUser ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.1)',
                              background: !isAdminUser ? 'rgba(255,255,255,0.05)' : 'transparent',
                              color: !isAdminUser ? '#aaa' : '#555',
                              transition: 'all 0.15s',
                            }}
                          >Client</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
