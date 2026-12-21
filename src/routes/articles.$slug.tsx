import { createFileRoute,notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { ContentPage } from '@/components/site/pages';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/articles/$slug')({loader:async({context,params})=>{const data=await context.queryClient.ensureQueryData(publicQuery(params.slug,true));if(!data.page)throw notFound();return data;},head:({loaderData})=>publicHead(loaderData),component:Post,errorComponent:Failure,notFoundComponent:Missing});
function Post(){const {slug}=Route.useParams();const {data}=useSuspenseQuery(publicQuery(slug,true));return <ContentPage data={data} eyebrow="Le journal"/>;}
