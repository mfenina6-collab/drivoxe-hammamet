'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { supabase, deleteCar, type Car } from '@/lib/supabase';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Save } from 'lucide-react';

const EMPTY: Omit<Car, 'id'> = {
  name: '', category: 'Sedan', price_per_day: 0,
  image_url: '', seats: 5, hp: 200, transmission: 'Automatic', tag: null, available: true,
};
const CATEGORIES   = ['Sedan', 'SUV', 'Sports', 'Coupe', 'Electric', 'Convertible', 'Economy'];
const TRANSMISSIONS = ['Automatic', 'Manual'];

export default function AdminCars() {
  const [cars,          setCars]          = useState<Car[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [modal,         setModal]         = useState<'add' | 'edit' | null>(null);
  const [form,          setForm]          = useState<Omit<Car, 'id'>>(EMPTY);
  const [editId,        setEditId]        = useState<number | null>(null);
  const [saving,        setSaving]        = useState(false);
  const [saveError,     setSaveError]     = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('cars').select('*').order('id');
    if (error) { console.error('Load error:', error); }
    setCars((data ?? []) as Car[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openAdd  = () => { setForm(EMPTY); setSaveError(''); setModal('add'); };
  const openEdit = (car: Car) => {
    const { id, ...rest } = car;
    setForm(rest); setEditId(id); setSaveError(''); setModal('edit');
  };
  const closeModal = () => { setModal(null); setEditId(null); setForm(EMPTY); setSaveError(''); };

  const save = async () => {
    if (!form.name.trim()) { setSaveError('Car name is required.'); return; }
    setSaving(true);
    setSaveError('');
    try {
      if (modal === 'add') {
        const { error } = await supabase.from('cars').insert([{
          name: form.name,
          category: form.category,
          price_per_day: Number(form.price_per_day),
          image_url: form.image_url || '',
          seats: Number(form.seats),
          hp: Number(form.hp),
          transmission: form.transmission,
          tag: form.tag || null,
          available: form.available,
        }]);
        if (error) { setSaveError(`Error: ${error.message}`); setSaving(false); return; }
      } else if (modal === 'edit' && editId) {
        const { error } = await supabase.from('cars').update({
          name: form.name,
          category: form.category,
          price_per_day: Number(form.price_per_day),
          image_url: form.image_url || '',
          seats: Number(form.seats),
          hp: Number(form.hp),
          transmission: form.transmission,
          tag: form.tag || null,
          available: form.available,
        }).eq('id', editId);
        if (error) { setSaveError(`Error: ${error.message}`); setSaving(false); return; }
      }
      await load();
      closeModal();
    } catch (e: any) {
      setSaveError(e?.message ?? 'Unknown error. Check your Supabase connection.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await deleteCar(id);
    setDeleteConfirm(null);
    await load();
  };

  const toggleAvail = async (car: Car) => {
    await supabase.from('cars').update({ available: !car.available }).eq('id', car.id);
    await load();
  };

  const f = (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const val = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked
        : e.target.type === 'number' ? Number(e.target.value)
        : e.target.value;
      setForm(prev => ({ ...prev, [field]: val }));
    };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700 }}>Cars</h1>
          <p style={{ color: '#555', fontSize: 13, marginTop: 4 }}>{cars.length} vehicles in fleet</p>
        </div>
        <button onClick={openAdd} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#E8281E', color: '#fff', border: 'none', borderRadius: 10,
          padding: '10px 18px', fontWeight: 600, fontSize: 14, cursor: 'pointer',
        }}>
          <Plus size={16} /> Add Car
        </button>
      </div>

      {/* Table */}
      <div style={{ background: '#0D0D0D', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['Car', 'Category', 'Price/Day', 'Specs', 'Tag', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 18px', textAlign: 'left', color: '#555', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? [...Array(4)].map((_, i) => (
                <tr key={i}><td colSpan={7} style={{ padding: 16 }}>
                  <div style={{ height: 20, background: 'rgba(255,255,255,0.04)', borderRadius: 6 }} />
                </td></tr>
              )) : cars.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 48, textAlign: 'center', color: '#444' }}>
                  No cars yet. Click "+ Add Car" to add your first vehicle.
                </td></tr>
              ) : cars.map(car => (
                <tr key={car.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {car.image_url ? (
                        <img src={car.image_url} alt={car.name}
                          style={{ width: 56, height: 40, objectFit: 'cover', borderRadius: 8, background: '#1a1a1a' }} />
                      ) : (
                        <div style={{ width: 56, height: 40, borderRadius: 8, background: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444', fontSize: 10 }}>IMG</div>
                      )}
                      <span style={{ color: '#ddd', fontSize: 14, fontWeight: 500 }}>{car.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', color: '#888', fontSize: 13 }}>{car.category}</td>
                  <td style={{ padding: '14px 18px', color: '#E8281E', fontSize: 14, fontWeight: 700 }}>{car.price_per_day} TND/jour</td>
                  <td style={{ padding: '14px 18px', color: '#666', fontSize: 12, whiteSpace: 'nowrap' }}>{car.seats}👤 · {car.hp}hp · {car.transmission}</td>
                  <td style={{ padding: '14px 18px' }}>
                    {car.tag && <span style={{ padding: '2px 8px', borderRadius: 12, background: 'rgba(232,40,30,0.15)', color: '#E8281E', fontSize: 11, fontWeight: 700 }}>{car.tag}</span>}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <button onClick={() => toggleAvail(car)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: car.available ? '#10B981' : '#555' }}>
                      {car.available ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                      <span style={{ fontSize: 12 }}>{car.available ? 'Available' : 'Unavailable'}</span>
                    </button>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(car)} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(59,130,246,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3B82F6' }}>
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDeleteConfirm(car.id)} style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(239,68,68,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          onClick={closeModal}>
          <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 18, padding: 28, width: '100%', maxWidth: 540, maxHeight: '92vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ color: '#fff', fontSize: 18, fontWeight: 700 }}>{modal === 'add' ? '+ Add New Car' : 'Edit Car'}</h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#666' }}><X size={20} /></button>
            </div>

            {/* Error display */}
            {saveError && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#EF4444', fontSize: 13 }}>
                ⚠️ {saveError}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Car Name *">
                <input value={form.name} onChange={f('name')} placeholder="e.g. BMW X5 SUV" />
              </Field>

              <Field label="Image URL">
                <input value={form.image_url ?? ''} onChange={f('image_url')} placeholder="https://..." />
              </Field>
              {form.image_url && (
                <img src={form.image_url} alt="preview"
                  style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 10, background: '#1a1a1a' }} />
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Category">
                  <select value={form.category} onChange={f('category')}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Transmission">
                  <select value={form.transmission} onChange={f('transmission')}>
                    {TRANSMISSIONS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </Field>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <Field label="Price/Day (TND)">
                  <input type="number" min="0" value={form.price_per_day} onChange={f('price_per_day')} />
                </Field>
                <Field label="Seats">
                  <input type="number" min="1" max="20" value={form.seats} onChange={f('seats')} />
                </Field>
                <Field label="Horsepower">
                  <input type="number" min="0" value={form.hp} onChange={f('hp')} />
                </Field>
              </div>

              <Field label="Tag (optional)">
                <input value={form.tag ?? ''} onChange={e => setForm(p => ({ ...p, tag: e.target.value || null }))} placeholder="Popular, New, Eco..." />
              </Field>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={{ color: '#999', fontSize: 13 }}>Available for rental</label>
                <button type="button" onClick={() => setForm(p => ({ ...p, available: !p.available }))}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: form.available ? '#10B981' : '#555', padding: 0 }}>
                  {form.available ? <ToggleRight size={26} /> : <ToggleLeft size={26} />}
                </button>
              </div>

              <button onClick={save} disabled={saving || !form.name.trim()} style={{
                marginTop: 8,
                background: saving ? '#333' : !form.name.trim() ? '#222' : '#E8281E',
                color: saving || !form.name.trim() ? '#666' : '#fff',
                border: 'none', borderRadius: 10, padding: '13px',
                fontWeight: 700, fontSize: 14,
                cursor: saving || !form.name.trim() ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                {saving
                  ? <><span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} /> Saving...</>
                  : <><Save size={16} /> Save Car</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: '#111', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 16, padding: '32px', maxWidth: 380, width: '100%', textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 16 }}>🗑️</div>
            <h3 style={{ color: '#fff', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete this car?</h3>
            <p style={{ color: '#666', fontSize: 14, marginBottom: 24 }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={() => setDeleteConfirm(null)} style={{ padding: '10px 24px', borderRadius: 8, background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', color: '#aaa', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{ padding: '10px 24px', borderRadius: 8, background: '#EF4444', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 700 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .admin-field input, .admin-field select {
          width: 100%; padding: 10px 14px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px; color: #fff; font-size: 14px; outline: none;
          transition: border-color 0.2s; font-family: inherit; box-sizing: border-box;
        }
        .admin-field input:focus, .admin-field select:focus { border-color: #E8281E; }
        .admin-field select option { background: #1a1a1a; }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', color: '#777', fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 7 }}>{label}</label>
      <div className="admin-field">{children}</div>
    </div>
  );
}
