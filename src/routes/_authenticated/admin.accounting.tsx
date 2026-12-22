import { createFileRoute } from '@tanstack/react-router';
import { bookingsQuery, roomsQuery } from '@/lib/booking/queries';
import { metadata } from '@/lib/cms/model';
import { Accounting } from '@/components/cms/accounting';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/_authenticated/admin/accounting')({
  loader: ({ context }) => Promise.all([ context.queryClient.ensureQueryData(bookingsQuery()), context.queryClient.ensureQueryData(roomsQuery())]),
  head: () => metadata('Comptabilité · studio.', 'Réservations du domaine.', true),
  component: Accounting,
  errorComponent: Failure,
  notFoundComponent: Missing,
});
