import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { addDays, today, type Range } from './rules';

/** Nights nobody can book in a room, from today on: stays, payments in progress and blocked dates. Dates only, never guest details. */
export async function takenRanges(roomId: string): Promise<Range[]> {
  const from = addDays(today(), -1);
  const [b, k] = await Promise.all([
    supabaseAdmin.from('bookings').select('check_in,check_out,status,expires_at').eq('room_id', roomId).gt('check_out', from).in('status', ['en_attente', 'confirmee', 'terminee']).limit(1000),
    supabaseAdmin.from('availability_blocks').select('start_date,end_date').eq('room_id', roomId).gt('end_date', from).limit(1000),
  ]);
  if (b.error || k.error) throw new Error('Disponibilités indisponibles.');
  const now = Date.now();
  return [
    ...b.data.filter((r) => r.status !== 'en_attente' || (r.expires_at !== null && Date.parse(r.expires_at) > now)).map((r) => ({ start: r.check_in, end: r.check_out })),
    ...k.data.map((r) => ({ start: r.start_date, end: r.end_date })),
  ];
}
