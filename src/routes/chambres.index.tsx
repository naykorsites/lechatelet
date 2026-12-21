import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { RoomsPage } from '@/components/site/pages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/chambres/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery()),
  head: ({ loaderData }) => publicHead(loaderData ? { ...loaderData, page: null } : undefined, {
    title: loaderData?.settings['rooms_title'] || 'Chambres & Suites',
    description: loaderData?.settings['rooms_intro'] || 'Les chambres et suites du château.',
    ...(loaderData?.rooms[0]?.featured_image ? { image: loaderData.rooms[0].featured_image } : {}),
  }),
  component: Rooms,
  errorComponent: Failure,
  notFoundComponent: Missing,
});

function Rooms() {
  const { data } = useSuspenseQuery(publicQuery());
  return <RoomsPage data={data} />;
}
