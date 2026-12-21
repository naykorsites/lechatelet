import { createFileRoute } from '@tanstack/react-router';
import { mediaQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { MediaLibrary } from '@/components/cms/media';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/_authenticated/admin/media')({loader:async({context})=>{return context.queryClient.ensureQueryData(mediaQuery());},head:()=>metadata('Médiathèque · studio.','Gérez votre site.',true),component:MediaLibrary,errorComponent:Failure,notFoundComponent:Missing});
