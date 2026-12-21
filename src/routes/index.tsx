import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { HomePage } from '@/components/site/pages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery()),
  head: ({ loaderData }) => publicHead(loaderData, {
    ...(loaderData?.settings['meta_title'] ? {} : { title: 'Chambres d’hôtes et suites au château' }),
    ...(loaderData?.settings['meta_description'] ? { description: loaderData.settings['meta_description'] } : {}),
    ...(loaderData?.settings['hero_image'] ? { image: loaderData.settings['hero_image'] } : {}),
  }),
  component: Home,
  errorComponent: Failure,
  notFoundComponent: Missing,
});

function Home() {
  const { data } = useSuspenseQuery(publicQuery());
  return <HomePage data={data} />;
}
