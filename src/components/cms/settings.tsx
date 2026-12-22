import { useState } from 'react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Globe, Search, Phone, Link2, Home, BedDouble, Mail, Images, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { settingsQuery, contentQuery } from '@/lib/cms/queries';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PageHeading, Panel, Field, Choice } from './common';
import { MediaPicker } from './media';

type FieldDef = { key: string; label: string; long?: boolean; media?: 'image' | 'video' };
type Group = { title: string; icon: LucideIcon; note?: string; fields: FieldDef[] };

const urlKeys = ['logo', 'favicon', 'social_facebook', 'social_instagram', 'social_linkedin', 'hero_video', 'hero_image', 'airbnb_url'];
const groups: Group[] = [
  { title: 'Identité du site', icon: Globe, fields: [{ key: 'site_name', label: 'Nom du site' }, { key: 'tagline', label: 'Slogan' }, { key: 'logo', label: 'URL du logo', media: 'image' }, { key: 'favicon', label: 'URL du favicon' }] },
  { title: 'Accueil · grande image et vidéo', icon: Home, note: 'La vidéo est lue en boucle, sans son. L’image s’affiche pendant son chargement, ou seule si aucune vidéo n’est choisie.', fields: [{ key: 'hero_eyebrow', label: 'Petite ligne au-dessus du titre' }, { key: 'hero_title', label: 'Titre' }, { key: 'hero_subtitle', label: 'Sous-titre', long: true }, { key: 'hero_button', label: 'Texte du bouton' }, { key: 'hero_video', label: 'URL de la vidéo d’arrière-plan', media: 'video' }, { key: 'hero_image', label: 'URL de l’image de secours', media: 'image' }] },
  { title: 'Accueil · chambres et appel à l’action', icon: BedDouble, note: 'Le texte de présentation du château se modifie dans Pages, sur la page choisie comme page d’accueil. Chaque chambre est une page au modèle « Chambre / Suite ».', fields: [{ key: 'rooms_title', label: 'Titre de la section chambres' }, { key: 'rooms_intro', label: 'Introduction des chambres', long: true }, { key: 'cta_title', label: 'Titre de l’appel à l’action' }, { key: 'cta_text', label: 'Texte de l’appel à l’action', long: true }, { key: 'cta_button', label: 'Texte du bouton' }] },
  { title: 'Réservation', icon: BedDouble, note: 'Le tarif par nuit, la capacité et le lien Airbnb propre à chaque chambre se règlent dans Pages, sur la fiche de la chambre. Le lien ci-dessous sert pour les chambres qui n’ont pas le leur.', fields: [{ key: 'booking_title', label: 'Titre de la page Réserver' }, { key: 'booking_intro', label: 'Introduction de la page Réserver', long: true }, { key: 'airbnb_url', label: 'Lien Airbnb général (https://…)' }] },
  { title: 'Page Contact', icon: Mail, fields: [{ key: 'contact_title', label: 'Titre' }, { key: 'contact_intro', label: 'Introduction', long: true }] },
  { title: 'Coordonnées', icon: Phone, fields: [{ key: 'contact_email', label: 'Email de contact' }, { key: 'phone', label: 'Téléphone' }, { key: 'address', label: 'Adresse', long: true }] },
  { title: 'Réseaux sociaux', icon: Link2, fields: [{ key: 'social_instagram', label: 'Instagram' }, { key: 'social_facebook', label: 'Facebook' }, { key: 'social_linkedin', label: 'LinkedIn' }] },
  { title: 'Référencement par défaut', icon: Search, fields: [{ key: 'meta_title', label: 'Titre SEO par défaut' }, { key: 'meta_description', label: 'Description SEO par défaut', long: true }] },
];

export function Settings() {
  const { data } = useSuspenseQuery(settingsQuery());
  const { data: pages } = useSuspenseQuery(contentQuery('pages'));
  const [values, setValues] = useState(data);
  const [picker, setPicker] = useState<FieldDef | null>(null);
  const query = useQueryClient();
  const save = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      if (urlKeys.includes(key) && value && !/^https?:\/\//.test(value)) throw new Error('Utilisez une URL http ou https.');
      const { error } = await supabase.from('site_settings').upsert({ key, value });
      if (error) throw new Error('Sauvegarde impossible.');
    },
    onSuccess: () => { query.invalidateQueries({ queryKey: ['cms', 'settings'] }); query.invalidateQueries({ queryKey: ['public-site'] }); },
    onError: (e) => toast.error(e.message),
  });
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const commit = (key: string) => { if ((values[key] ?? '') !== (data[key] ?? '')) save.mutate({ key, value: values[key] ?? '' }); };
  const choose = (key: string, value: string) => { set(key, value); save.mutate({ key, value }); };
  return (
    <>
      <PageHeading title="Paramètres" description="Les détails qui rendent votre site unique." action={<span className="save-state"><Check size={16} />{save.isPending ? 'Sauvegarde…' : 'Sauvegarde automatique à la sortie du champ'}</span>} />
      <div className="settings-grid">
        {groups.map((g) => (
          <Panel key={g.title} title={g.title} action={<g.icon size={18} className="text-muted-foreground" />}>
            <div className="p-6">
              {g.note && <p className="text-sm text-muted-foreground mb-5">{g.note}</p>}
              {g.fields.map((f) => {
                const value = values[f.key] ?? '';
                return (
                  <div key={f.key}>
                    <div onBlur={() => commit(f.key)}>
                      {f.long
                        ? <label className="field"><span>{f.label}</span><Textarea rows={3} value={value} onChange={(e) => set(f.key, e.target.value)} /></label>
                        : <Field label={f.label} value={value} onChange={(v) => set(f.key, v)} />}
                    </div>
                    {f.media && (
                      <div className="setting-media">
                        {/^https:\/\//.test(value) && (f.media === 'image' ? <img src={value} alt="Aperçu" width={96} height={60} /> : <video src={value} muted preload="metadata" aria-label="Aperçu de la vidéo" />)}
                        <Button variant="outline" size="sm" onClick={() => setPicker(f)}><Images />Choisir dans la médiathèque</Button>
                        {value && <Button variant="ghost" size="sm" onClick={() => choose(f.key, '')}>Retirer</Button>}
                      </div>
                    )}
                  </div>
                );
              })}
              {g.title === 'Identité du site' && <Choice label="Page d’accueil (texte de présentation)" value={values['home_page'] || '__none'} onChange={(v) => choose('home_page', v === '__none' ? '' : v)} options={[{ value: '__none', label: 'Aucune' }, ...pages.filter((p) => p.status === 'published' && p.template !== 'room').map((p) => ({ value: p.slug, label: p.title }))]} />}
            </div>
          </Panel>
        ))}
      </div>
      <p className="text-sm text-muted-foreground mt-6">Les paramètres sont publics. N’y enregistrez jamais de mots de passe ou de clés privées.</p>
      <Dialog open={!!picker} onOpenChange={(open) => !open && setPicker(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-auto">
          <DialogTitle>{picker?.media === 'video' ? 'Choisir une vidéo' : 'Choisir une image'}</DialogTitle>
          <DialogDescription>Les fichiers viennent de votre médiathèque.</DialogDescription>
          {picker?.media && <MediaPicker kind={picker.media} onSelect={(m) => { choose(picker.key, m.url); setPicker(null); }} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
