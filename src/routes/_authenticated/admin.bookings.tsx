import { createFileRoute } from '@tanstack/react-router';
import { bookingsQuery, roomsQuery } from '@/lib/booking/queries';
import { metadata } from '@/lib/cms/model';
import { Bookings } from '@/components/cms/bookings';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/_authenticated/admin/bookings')({
  loader: ({ context }) => Promise.all([ context.queryClient.ensureQueryData(bookingsQuery()), context.queryClient.ensureQueryData(roomsQuery())]),
  head: () => metadata('Réservations · studio.', 'Réservations du domaine.', true),
  component: Bookings,
  errorComponent: Failure,
  notFoundComponent: Missing,
});
