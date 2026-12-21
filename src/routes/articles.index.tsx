import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { PublicSite,publicHead } from '@/components/cms/public-site';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/articles/')({loader:({context})=>context.queryClient.ensureQueryData(publicQuery()),head:({loaderData})=>publicHead(loaderData?{...loaderData,page:null,settings:{...loaderData.settings,meta_title:'Articles & actualités'}}:undefined),component:Blog,errorComponent:Failure,notFoundComponent:Missing});
function Blog(){const {data}=useSuspenseQuery(publicQuery());return <PublicSite data={data} blog/>;}
