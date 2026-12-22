import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/** Admin reads; row-level security limits them to the editorial team. */
export const roomsQuery = () => queryOptions({ queryKey: ['cms', 'rooms'], queryFn: async () => {
  const { data, error } = await supabase.from('pages').select('id,title,slug,status,nightly_rate_cents,capacity,airbnb_url,is_bookable').eq('template', 'room').order('order_index').limit(100);
  if (error) throw error;
  return data;
} });
export const bookingsQuery = () => queryOptions({ queryKey: ['cms', 'bookings'], queryFn: async () => {
  const { data, error } = await supabase.from('bookings').select('*').order('check_in', { ascending: false }).limit(1000);
  if (error) throw error;
  return data;
} });
export const blocksQuery = () => queryOptions({ queryKey: ['cms', 'blocks'], queryFn: async () => {
  const { data, error } = await supabase.from('availability_blocks').select('*').order('start_date').limit(1000);
  if (error) throw error;
  return data;
} });
