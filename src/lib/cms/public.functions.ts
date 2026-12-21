import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { cleanHtml } from './model';
export const getPublicSite = createServerFn({method:'GET'}).inputValidator(z.object({slug:z.string().optional(),post:z.boolean().optional()})).handler(async({data:input})=>{
 const key=process.env['SUPABASE_PUBLISHABLE_KEY'] || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
 const url=process.env['SUPABASE_URL'] || import.meta.env.VITE_SUPABASE_URL;
 const db=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const [s,m]=await Promise.all([db.from('site_settings').select('key,value'),db.from('menus').select('*').eq('is_visible',true).order('order_index')]);
 if(s.error||m.error)throw new Error('Le site est temporairement indisponible.');
 const settings=Object.fromEntries(s.data.map(s=>[s.key,s.value])) as Record<string,string>;
 const slug=input.slug||settings['home_page']; let page=null;
 if(slug){const r=await db.from(input.post?'posts':'pages').select('*').eq('status','published').eq('slug',slug).maybeSingle();if(r.error)throw new Error('Impossible de charger ce contenu.');page=r.data?{...r.data,content:cleanHtml(r.data.content)}:null;}
 const posts=await db.from('posts').select('id,title,slug,meta_description,published_at').eq('status','published').order('published_at',{ascending:false}).limit(100);
 return {settings,menus:m.data,page,posts:posts.data??[]};
});
