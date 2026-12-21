import { createFileRoute, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { RoomPage } from '@/components/site/pages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/chambres/$slug')({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(publicQuery(params.slug));
    if (!data.page || data.page.template !== 'room') throw notFound();
    return data;
  },
  head: ({ loaderData }) => publicHead(loaderData),
  component: Room,
  errorComponent: Failure,
  notFoundComponent: Missing,
});

function Room() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(publicQuery(slug));
  return <RoomPage data={data} />;
}
