import { createFileRoute } from '@tanstack/react-router';
import { dashboardQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { Dashboard } from '@/components/cms/dashboard';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/_authenticated/admin/')({loader:({context})=>context.queryClient.ensureQueryData(dashboardQuery()),head:()=>metadata('Tableau de bord · studio.','Votre espace de gestion de contenu.',true),component:Dashboard,errorComponent:Failure,notFoundComponent:Missing});
