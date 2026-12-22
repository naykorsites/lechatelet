import { createFileRoute } from '@tanstack/react-router';
import { blocksQuery, bookingsQuery, roomsQuery } from '@/lib/booking/queries';
import { metadata } from '@/lib/cms/model';
import { Planning } from '@/components/cms/planning';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/_authenticated/admin/planning')({
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(blocksQuery()), context.queryClient.ensureQueryData(bookingsQuery()), context.queryClient.ensureQueryData(roomsQuery())]),
  head: () => metadata('Planning · studio.', 'Réservations du domaine.', true),
  component: Planning,
  errorComponent: Failure,
  notFoundComponent: Missing,
});
