import { useState } from 'react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight, Lock, Unlock } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { blocksQuery, bookingsQuery, roomsQuery } from '@/lib/booking/queries';
import { addDays, frDate, isDead, nightTaken, today } from '@/lib/booking/rules';
import { MonthGrid, monthStart } from '@/components/booking/month-grid';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeading, Panel, Empty, Field, Choice } from './common';

const reasons = [{ value: 'fermeture', label: 'Fermeture du château' }, { value: 'airbnb', label: 'Réservé sur Airbnb' }, { value: 'entretien', label: 'Entretien' }, { value: 'autre', label: 'Autre' }];
const reasonLabel = (r: string) => reasons.find((x) => x.value === r)?.label ?? r;

/** Calendar of one room: confirmed stays, payments in progress and blocked nights; a click or two selects nights to block. */
export function Planning() {
  const { data: rooms } = useSuspenseQuery(roomsQuery());
  const { data: bookings } = useSuspenseQuery(bookingsQuery());
  const { data: blocks } = useSuspenseQuery(blocksQuery());
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const [offset, setOffset] = useState(0);
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [reason, setReason] = useState('fermeture');
  const [note, setNote] = useState('');
  const [all, setAll] = useState(false);
  const query = useQueryClient();
  const from = today();
  const live = bookings.filter((b) => b.room_id === roomId && !isDead(b));
  const booked = live.filter((b) => b.status !== 'en_attente').map((b) => ({ start: b.check_in, end: b.check_out }));
  const pending = live.filter((b) => b.status === 'en_attente').map((b) => ({ start: b.check_in, end: b.check_out }));
  const roomBlocks = blocks.filter((k) => k.room_id === roomId);
  const blocked = roomBlocks.map((k) => ({ start: k.start_date, end: k.end_date }));
  const refresh = () => query.invalidateQueries({ queryKey: ['cms', 'blocks'] });

  const block = useMutation({
    mutationFn: async () => {
      if (!start || !end) throw new Error('Choisissez des dates.');
      const targets = all ? rooms.map((r) => r.id) : [roomId];
      const failed: string[] = [];
      for (const id of targets) {
        const { error } = await supabase.from('availability_blocks').insert({ room_id: id, start_date: start, end_date: addDays(end, 1), reason, note: note.trim() });
        if (error) failed.push(rooms.find((r) => r.id === id)?.title ?? '');
      }
      if (failed.length) throw new Error(`Blocage impossible pour ${failed.join(', ')} : une réservation existe sur ces dates.`);
    },
    onSuccess: () => { setStart(null); setEnd(null); setNote(''); toast.success('Dates bloquées'); },
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  });
  const unblock = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('availability_blocks').delete().eq('id', id);
      if (error) throw new Error('Déblocage impossible.');
    },
    onSuccess: () => toast.success('Dates débloquées'),
    onError: (e) => toast.error(e.message),
    onSettled: refresh,
  });

  function dayState(d: string) {
    const state = nightTaken(d, booked) ? 'booked' : nightTaken(d, pending) ? 'pending' : nightTaken(d, blocked) ? 'blocked' : '';
    const picked = start && end && d >= start && d <= end;
    return {
      className: `${state ? `bk-${state}` : ''} ${picked ? 'bk-selected' : ''} ${d === from ? 'bk-today' : ''} ${d < from ? 'bk-past' : ''}`,
      label: state === 'booked' ? 'réservé' : state === 'pending' ? 'paiement en cours' : state === 'blocked' ? 'bloqué' : 'libre',
    };
  }
  function onDay(d: string) {
    if (start && start === end && d > start) setEnd(d);
    else { setStart(d); setEnd(d); }
  }

  if (!rooms.length) return <><PageHeading eyebrow="RÉSERVATIONS" title="Planning & disponibilités" description="Le calendrier de vos chambres." /><Panel><Empty title="Aucune chambre" description="Créez d’abord une page au modèle « Chambre / Suite »." /></Panel></>;
  const upcoming = live.filter((b) => b.check_out >= from).sort((a, b) => a.check_in.localeCompare(b.check_in));
  return (
    <>
      <PageHeading eyebrow="RÉSERVATIONS" title="Planning & disponibilités" description="Voyez les séjours d’un coup d’œil et bloquez les nuits fermées ou prises sur Airbnb." />
      <div className="room-tabs" role="tablist" aria-label="Chambre">
        {rooms.map((r) => <button key={r.id} type="button" role="tab" aria-selected={r.id === roomId} onClick={() => { setRoomId(r.id); setStart(null); setEnd(null); }}>{r.title}</button>)}
      </div>
      <div className="planning-grid">
        <Panel title="Calendrier" action={<span className="flex gap-1"><Button variant="ghost" size="icon" aria-label="Mois précédents" onClick={() => setOffset(offset - 1)}><ChevronLeft /></Button><Button variant="ghost" size="sm" onClick={() => setOffset(0)}>Aujourd’hui</Button><Button variant="ghost" size="icon" aria-label="Mois suivants" onClick={() => setOffset(offset + 1)}><ChevronRight /></Button></span>}>
          <div className="planning-months">
            {[0, 1, 2].map((i) => <MonthGrid key={i} month={monthStart(from, offset + i)} day={dayState} onDay={onDay} />)}
          </div>
          <p className="planning-legend"><span className="bk-key bk-booked" />Réservé<span className="bk-key bk-pending" />Paiement en cours<span className="bk-key bk-blocked" />Bloqué<span className="bk-key bk-selected" />Sélection</p>
        </Panel>
        <div>
          <Panel title="Bloquer des dates">
            <div className="p-5">
              {start && end ? (
                <>
                  <p className="text-sm mb-4">{start === end ? `Nuit du ${frDate(start)}. Cliquez sur une date ultérieure pour étendre la période.` : `Du ${frDate(start)} au ${frDate(end)} inclus.`}</p>
                  <Choice label="Motif" value={reason} onChange={setReason} options={reasons} />
                  <Field label="Note (facultatif)" value={note} onChange={setNote} placeholder="Ex. travaux dans la suite" />
                  {rooms.length > 1 && <label className="flex items-center gap-2 text-sm mb-4"><Checkbox checked={all} onCheckedChange={(v) => setAll(v === true)} />Appliquer à toutes les chambres</label>}
                  <div className="flex flex-wrap gap-2"><Button disabled={block.isPending} onClick={() => block.mutate()}><Lock />Bloquer ces dates</Button><Button variant="ghost" onClick={() => { setStart(null); setEnd(null); }}>Annuler</Button></div>
                </>
              ) : <p className="text-sm text-muted-foreground">Cliquez sur une date du calendrier, puis sur une seconde pour sélectionner une période.</p>}
            </div>
          </Panel>
          <Panel title="Dates bloquées" className="mt-6">
            {roomBlocks.filter((k) => k.end_date > from).map((k) => (
              <div key={k.id} className="block-row">
                <span><strong>{frDate(k.start_date)}{addDays(k.end_date, -1) !== k.start_date ? ` → ${frDate(addDays(k.end_date, -1))}` : ''}</strong><small>{reasonLabel(k.reason)}{k.note ? ` · ${k.note}` : ''}</small></span>
                <Button variant="outline" size="sm" disabled={unblock.isPending} onClick={() => unblock.mutate(k.id)}><Unlock />Débloquer</Button>
              </div>
            ))}
            {!roomBlocks.some((k) => k.end_date > from) && <p className="p-5 text-sm text-muted-foreground">Aucune date bloquée à venir pour cette chambre.</p>}
          </Panel>
          <Panel title="Séjours à venir" className="mt-6" action={<Link to="/admin/bookings" className="small-link">Tout voir</Link>}>
            {upcoming.map((b) => (
              <div key={b.id} className="block-row">
                <span><strong>{frDate(b.check_in)} → {frDate(b.check_out)}</strong><small>{b.first_name} {b.last_name} · {b.guests} pers.{b.status === 'en_attente' ? ' · paiement en cours' : ''}</small></span>
              </div>
            ))}
            {!upcoming.length && <p className="p-5 text-sm text-muted-foreground">Aucun séjour à venir dans cette chambre.</p>}
          </Panel>
        </div>
      </div>
    </>
  );
}
