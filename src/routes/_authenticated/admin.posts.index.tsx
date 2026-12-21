import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { contentQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { ContentList } from '@/components/cms/content-list';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/_authenticated/admin/posts/')({validateSearch:z.object({q:z.string().optional(),status:z.string().optional()}),loader:({context})=>context.queryClient.ensureQueryData(contentQuery('posts')),head:()=>metadata('Articles · studio.','Gérez vos contenus.',true),component:()=> <ContentList table="posts"/>,errorComponent:Failure,notFoundComponent:Missing});
