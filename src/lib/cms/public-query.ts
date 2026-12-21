import { queryOptions } from '@tanstack/react-query';
import { getPublicSite } from './public.functions';
export const publicQuery=(slug?:string,post=false)=>queryOptions({queryKey:['public-site',slug,post],queryFn:()=>getPublicSite({data:{...(slug?{slug}:{}),post}})});
