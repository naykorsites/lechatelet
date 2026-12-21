import { useState } from 'react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { messagesQuery } from '@/lib/cms/queries';
import type { Database } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PageHeading, Panel, Empty } from './common';

type Message = Database['public']['Tables']['contact_messages']['Row'];
const when = (s: string) => new Date(s).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** Contact form messages, newest first. Opening one marks it as read. */
export function Messages() {
  const { data } = useSuspenseQuery(messagesQuery());
  const [selected, setSelected] = useState<Message | null>(null);
  const query = useQueryClient();
  const refresh = () => query.invalidateQueries({ queryKey: ['cms', 'messages'] });
  const read = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase.from('contact_messages').update({ is_read }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error('Mise à jour impossible'),
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contact_messages').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { setSelected(null); refresh(); toast.success('Message supprimé'); },
    onError: () => toast.error('Suppression impossible'),
  });
  const unread = data.filter((m) => !m.is_read).length;
  return (
    <>
      <PageHeading title="Messages" description={unread ? `${unread} message${unread > 1 ? 's' : ''} non lu${unread > 1 ? 's' : ''} sur ${data.length}.` : 'Les demandes envoyées depuis la page Contact.'} />
      <Panel>
        {data.map((m) => (
          <button key={m.id} type="button" className={`message-row ${m.is_read ? '' : 'unread'}`} onClick={() => { setSelected(m); if (!m.is_read) read.mutate({ id: m.id, is_read: true }); }}>
            <span className="message-head"><strong>{!m.is_read && <span className="unread-dot" aria-label="Non lu" />}{m.name}{m.dates ? ` · ${m.dates}` : ''}</strong><small>{when(m.created_at)}</small></span>
            <p>{m.message}</p>
          </button>
        ))}
        {!data.length && <Empty title="Aucun message pour le moment" description="Les demandes envoyées depuis le formulaire de contact apparaîtront ici." />}
      </Panel>
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-auto">
          <DialogTitle>{selected?.name}</DialogTitle>
          <DialogDescription>{selected ? `Reçu le ${when(selected.created_at)}` : ''}</DialogDescription>
          {selected && (
            <>
              <dl className="message-detail">
                <div><dt>E-mail</dt><dd><a className="underline" href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
                {selected.phone && <div><dt>Téléphone</dt><dd>{selected.phone}</dd></div>}
                {selected.dates && <div><dt>Dates souhaitées</dt><dd>{selected.dates}</dd></div>}
                <div><dt>Message</dt><dd>{selected.message}</dd></div>
              </dl>
              <div className="flex flex-wrap justify-between gap-2">
                <Button variant="destructive" disabled={remove.isPending} onClick={() => { if (window.confirm('Supprimer définitivement ce message ?')) remove.mutate(selected.id); }}><Trash2 />Supprimer</Button>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => { read.mutate({ id: selected.id, is_read: false }); setSelected(null); }}>Marquer comme non lu</Button>
                  <Button asChild><a href={`mailto:${selected.email}`}><Mail />Répondre</a></Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
