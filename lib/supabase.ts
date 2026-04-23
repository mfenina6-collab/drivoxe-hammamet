import { createClient } from '@supabase/supabase-js';

// ── Real direct client — no Proxy nonsense ───────────────────────
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
);

// ── Types ────────────────────────────────────────────────────────
export type Car = {
  id: number; name: string; category: string; price_per_day: number;
  image_url: string; seats: number; hp: number; transmission: string;
  tag: string | null; available: boolean;
};
export type Booking = {
  id?: number; name: string; email: string; phone: string;
  car_name: string; message: string; status?: string;
  user_id?: string | null; created_at?: string;
};
export type SiteSettings = {
  id?: number; whatsapp_number: string; whatsapp_message: string;
  phone: string; email: string; address: string; hours: string; map_embed_url: string;
};
export type UserProfile = {
  id: string; email: string; full_name: string;
  role: 'admin' | 'client'; created_at: string; bookings_count?: number;
};

// ── Role check ───────────────────────────────────────────────────
export async function isAdmin(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return false;
  const { data } = await supabase
    .from('user_roles').select('role').eq('user_id', userId).single();
  return data?.role === 'admin';
}

// ── Public helpers ───────────────────────────────────────────────
export async function getCars(): Promise<Car[]> {
  const { data, error } = await supabase
    .from('cars').select('*').order('price_per_day', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function submitBooking(booking: Omit<Booking, 'id' | 'created_at'>) {
  const { data, error } = await supabase.from('bookings').insert([booking]).select();
  if (error) throw error;
  return data;
}

// ── Auth helpers ─────────────────────────────────────────────────
export async function userSignUp(email: string, password: string, fullName: string) {
  const { data, error } = await supabase.auth.signUp({
    email, password, options: { data: { full_name: fullName } },
  });
  if (error) throw error;
  return data;
}
export async function userSignIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}
export async function userSignOut() { await supabase.auth.signOut(); }
export async function getUserSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}
export async function adminSignIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const userId = data.session?.user?.id;
  if (!userId) throw new Error('No session');
  const { data: roleData } = await supabase
    .from('user_roles').select('role').eq('user_id', userId).single();
  if (!roleData || roleData.role !== 'admin') {
    await supabase.auth.signOut();
    throw new Error('Accès refusé. Ce compte n\'a pas les droits administrateur.');
  }
  return data;
}
export async function adminSignOut() { await supabase.auth.signOut(); }
export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// ── Admin DB helpers ─────────────────────────────────────────────
export async function getBookings() {
  const { data, error } = await supabase
    .from('bookings').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
export async function addCar(car: Omit<Car, 'id'>) {
  const { data, error } = await supabase.from('cars').insert([car]).select();
  if (error) throw error;
  return data;
}
export async function updateCar(id: number, updates: Partial<Car>) {
  const { data, error } = await supabase.from('cars').update(updates).eq('id', id).select();
  if (error) throw error;
  return data;
}
export async function deleteCar(id: number) {
  const { error } = await supabase.from('cars').delete().eq('id', id);
  if (error) throw error;
}
export async function deleteBooking(id: number) {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}
export async function updateBookingStatus(id: number, status: string) {
  const { data, error } = await supabase.from('bookings').update({ status }).eq('id', id).select();
  if (error) throw error;
  return data;
}

// ── Settings helpers ─────────────────────────────────────────────
const DEFAULT_SETTINGS: SiteSettings = {
  whatsapp_number: '21600000000',
  whatsapp_message: 'Bonjour! Je souhaite louer une voiture à Hammamet.',
  phone: '+216 XX XXX XXX', email: 'info@drivoxe.com',
  address: 'Avenue Habib Bourguiba, Hammamet, Tunisie',
  hours: 'Lun–Dim: 8h00 – 20h00', map_embed_url: '',
};
export async function getSettings(): Promise<SiteSettings> {
  try {
    const { data, error } = await supabase.from('settings').select('*').limit(1).single();
    if (error || !data) return DEFAULT_SETTINGS;
    return data as SiteSettings;
  } catch { return DEFAULT_SETTINGS; }
}
export async function saveSettings(settings: Partial<SiteSettings>): Promise<void> {
  const { data } = await supabase.from('settings').select('id').limit(1).single();
  if (data?.id) {
    const { error } = await supabase.from('settings').update(settings).eq('id', data.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('settings').insert([{ ...DEFAULT_SETTINGS, ...settings }]);
    if (error) throw error;
  }
}

// ── User management ──────────────────────────────────────────────
export async function getAllUsers(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('user_profiles_view').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as UserProfile[];
}
export async function setUserRole(userId: string, role: 'admin' | 'client') {
  const { data } = await supabase.from('user_roles').select('id').eq('user_id', userId).single();
  if (data?.id) {
    const { error } = await supabase.from('user_roles').update({ role }).eq('user_id', userId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('user_roles').insert([{ user_id: userId, role }]);
    if (error) throw error;
  }
}
