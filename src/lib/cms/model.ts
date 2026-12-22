import type { Database } from '@/integrations/supabase/types';
import sanitizeHtml from 'sanitize-html';
export type Content = Database['public']['Tables']['pages']['Row'] & { category?: string; published_at?: string | null };
export type Media = Database['public']['Tables']['media_files']['Row'];
export type Menu = Database['public']['Tables']['menus']['Row'];
export type ContentTable = 'pages' | 'posts';
export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function validSlug(s: string) { return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && !['admin','articles','reset-password','chambres','reserver'].includes(s); }
export function safeUrl(s: string) { return /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i.test(s) ? s : '#'; }
export function cleanHtml(s: string) { return sanitizeHtml(s,{allowedTags:['p','br','strong','b','em','i','s','h1','h2','h3','ul','ol','li','blockquote','a','img','hr','code','pre'],allowedAttributes:{a:['href','target','rel'],img:['src','alt','width','height']},allowedSchemes:['http','https','mailto','tel'],allowProtocolRelative:false,transformTags:{a:sanitizeHtml.simpleTransform('a',{rel:'noopener noreferrer'})}}); }
export function metadata(title: string, description: string, admin=false) { return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...(admin?[{name:'robots',content:'noindex,nofollow'}]:[])]}; }
export const dateLabel=(s:string)=>new Date(s).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
export const httpsUrl=(s:string|null|undefined)=>s&&/^https:\/\//.test(s)?s:'';
