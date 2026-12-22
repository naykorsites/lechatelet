import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { ReservePage } from '@/components/site/pages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/reserver')({
  validateSearch: (search: Record<string, unknown>): { chambre?: string } => {
    const room = search['chambre'];
    return typeof room === 'string' && room ? { chambre: room.slice(0, 80) } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery()),
  head: ({ loaderData }) => publicHead(loaderData ? { ...loaderData, page: null } : undefined, {
    title: loaderData?.settings['booking_title'] || 'Réserver votre séjour',
    description: loaderData?.settings['booking_intro'] || 'Consultez les disponibilités des chambres et suites du château et réservez votre séjour en direct.',
  }),
  component: Reserve,
  errorComponent: Failure,
  notFoundComponent: Missing,
});

function Reserve() {
  const { data } = useSuspenseQuery(publicQuery());
  const { chambre } = Route.useSearch();
  return <ReservePage data={data} {...(chambre ? { room: chambre } : {})} />;
}
