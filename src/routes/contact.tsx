import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { ContactPage } from '@/components/site/pages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/contact')({
  validateSearch: (search: Record<string, unknown>): { chambre?: string } => {
    const room = search['chambre'];
    return typeof room === 'string' && room ? { chambre: room.slice(0, 80) } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery()),
  head: ({ loaderData }) => publicHead(loaderData ? { ...loaderData, page: null } : undefined, {
    title: loaderData?.settings['contact_title'] || 'Contact & réservation',
    description: loaderData?.settings['contact_intro'] || 'Contactez le domaine pour préparer votre séjour.',
  }),
  component: Contact,
  errorComponent: Failure,
  notFoundComponent: Missing,
});

function Contact() {
  const { data } = useSuspenseQuery(publicQuery());
  const { chambre } = Route.useSearch();
  return <ContactPage data={data} {...(chambre ? { room: chambre } : {})} />;
}
