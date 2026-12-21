import type { ReactNode } from 'react';
import { FileText, ArrowRight, AlertCircle } from 'lucide-react';
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select,SelectContent,SelectItem,SelectTrigger,SelectValue } from '@/components/ui/select';
export function PageHeading({eyebrow='VOTRE ESPACE ÉDITORIAL',title,description,action}:{eyebrow?:string;title:string;description:string;action?:ReactNode}){return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="text-muted-foreground mt-2">{description}</p></div>{action}</div>;}
export function Panel({title,children,action,className=''}:{title?:string;children:ReactNode;action?:ReactNode;className?:string}){return <section className={`panel ${className}`}>{title&&<div className="panel-title"><h2>{title}</h2>{action}</div>}{children}</section>;}
export function Empty({title,description,action}:{title:string;description:string;action?:ReactNode}){return <div className="empty-state"><span className="empty-icon"><FileText size={26}/></span><h3>{title}</h3><p>{description}</p>{action}</div>;}
export function Field({label,value,onChange,type='text',placeholder='',required=false}:{label:string;value:string;onChange:(s:string)=>void;type?:string;placeholder?:string;required?:boolean}){return <label className="field"><span>{label}</span><Input value={value} type={type} onChange={e=>onChange(e.target.value)} placeholder={placeholder} required={required}/></label>;}
export function Choice({label,value,onChange,options}:{label:string;value:string;onChange:(s:string)=>void;options:{value:string;label:string}[]}){return <div className="field"><span>{label}</span><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue/></SelectTrigger><SelectContent>{options.map(o=><SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select></div>;}
export function Failure({reset}:ErrorComponentProps){const router=useRouter();return <div className="empty-state"><AlertCircle/><h2>Chargement impossible</h2><p>Vérifiez votre connexion et votre accès au CMS.</p><Button onClick={()=>{router.invalidate();reset();}}>Réessayer</Button></div>;}
export function Missing(){return <Empty title="Contenu introuvable" description="Ce contenu n’existe pas ou n’est pas publié."/>;}
export function Status({status}:{status:string}){return <span className={`status ${status==='published'?'published':'draft'}`}><i/>{status==='published'?'Publié':'Brouillon'}</span>;}
export function Arrow(){return <ArrowRight size={16}/>;}
