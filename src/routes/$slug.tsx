import { createFileRoute, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { ContentPage, RoomPage } from '@/components/site/pages';
import { Failure, Missing } from '@/components/cms/common';

export const Route = createFileRoute('/$slug')({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(publicQuery(params.slug));
    if (!data.page) throw notFound();
    return data;
  },
  head: ({ loaderData }) => publicHead(loaderData),
  component: Page,
  errorComponent: Failure,
  notFoundComponent: Missing,
});

function Page() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(publicQuery(slug));
  return data.page?.template === 'room' ? <RoomPage data={data} /> : <ContentPage data={data} />;
}
