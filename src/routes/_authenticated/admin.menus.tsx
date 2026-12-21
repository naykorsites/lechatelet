import { createFileRoute } from '@tanstack/react-router';
import { menusQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { Menus } from '@/components/cms/menus';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/_authenticated/admin/menus')({loader:async({context})=>{return context.queryClient.ensureQueryData(menusQuery());},head:()=>metadata('Menus · studio.','Gérez votre site.',true),component:Menus,errorComponent:Failure,notFoundComponent:Missing});
