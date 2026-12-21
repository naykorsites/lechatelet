import { createFileRoute } from '@tanstack/react-router';
import { detailQuery } from '@/lib/cms/queries';
import { metadata } from '@/lib/cms/model';
import { ContentEditor } from '@/components/cms/editor';
import { Failure,Missing } from '@/components/cms/common';
export const Route=createFileRoute('/_authenticated/admin/pages/$id')({loader:({context,params})=>context.queryClient.ensureQueryData(detailQuery('pages',params.id)),head:()=>metadata('Éditeur · Pages · studio.','Créez et publiez votre contenu.',true),component:Editor,errorComponent:Failure,notFoundComponent:Missing});
function Editor(){const {id}=Route.useParams();return <ContentEditor key={id} table="pages" id={id}/>;}
