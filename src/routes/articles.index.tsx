import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicQuery } from '@/lib/cms/public-query';
import { publicHead } from '@/components/site/head';
import { BlogPage } from '@/components/site/pages';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/articles/')({loader:({context})=>context.queryClient.ensureQueryData(publicQuery()),head:({loaderData})=>publicHead(loaderData?{...loaderData,page:null}:undefined,{title:'Articles & actualités'}),component:Blog,errorComponent:Failure,notFoundComponent:Missing});
function Blog(){const {data}=useSuspenseQuery(publicQuery());return <BlogPage data={data}/>;}
