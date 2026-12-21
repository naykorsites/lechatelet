import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { PublicSite,publicHead } from '@/components/cms/public-site';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/')({loader:({context})=>context.queryClient.ensureQueryData(publicQuery()),head:({loaderData})=>publicHead(loaderData),component:Home,errorComponent:Failure,notFoundComponent:Missing});
function Home(){const {data}=useSuspenseQuery(publicQuery());return <PublicSite data={data}/>;}
