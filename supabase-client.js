import { createClient } from '@supabase/supabase-js';

// Publishable browser configuration. Authorization is enforced by database RLS.
const supabase = createClient('https://hetzmntveheslfobynww.supabase.co', 'sb_publishable_nSAsTEJUDUR7q9TL1_9pOw_W4Mtl092', {
  auth: { storageKey: 'fivefold-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
});
const table = 'fivefold_readings';
const fields = 'id,name,birthday,topic,picked_guide,snapshot,created_at,updated_at';

async function session(create = false) {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) return data.session;
  if (!create) return null;
  const signedIn = await supabase.auth.signInAnonymously();
  if (signedIn.error) throw signedIn.error;
  return signedIn.data.session;
}

export async function listSavedReadings() {
  const active = await session();
  if (!active) return [];
  const { data, error } = await supabase.from(table).select(fields).eq('user_id', active.user.id).order('updated_at', { ascending: false }).limit(10);
  if (error) throw error;
  return data;
}

export async function saveCloudReading(reading, exists) {
  const active = await session(true);
  const payload = { ...reading, user_id: active.user.id, updated_at: new Date().toISOString() };
  const query = exists ? supabase.from(table).update(payload).eq('id', reading.id) : supabase.from(table).insert(payload);
  const { data, error } = await query.select(fields).single();
  if (error) throw error;
  return data;
}

export async function deleteCloudReading(id) {
  if (!await session()) throw new Error('Your saved-reading session has expired.');
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}
