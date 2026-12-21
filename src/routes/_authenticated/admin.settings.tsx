import { createFileRoute } from '@tanstack/react-router';
import { settingsQuery,contentQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { Settings } from '@/components/cms/settings';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/_authenticated/admin/settings')({loader:async({context})=>{await context.queryClient.ensureQueryData(contentQuery('pages'));return context.queryClient.ensureQueryData(settingsQuery());},head:()=>metadata('Paramètres · studio.','Gérez votre site.',true),component:Settings,errorComponent:Failure,notFoundComponent:Missing});
