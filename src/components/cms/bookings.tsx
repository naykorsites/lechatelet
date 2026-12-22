import { useState } from 'react';
import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Ban, Check, Banknote, Undo2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { bookingsQuery, roomsQuery } from '@/lib/booking/queries';
import { euros, filterOf, frDate, isDate, isDead, methodLabel, nightsBetween, paymentLabel, quote, statusLabel, today, type BookingFilter } from '@/lib/booking/rules';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PageHeading, Panel, Empty, Field, Choice } from './common';

type Booking = Database['public']['Tables']['bookings']['Row'];
type Patch = Database['public']['Tables']['bookings']['Update'];
const filters: { value: BookingFilter; label: string }[] = [{ value: 'a_venir', label: 'À venir' }, { value: 'passees', label: 'Passées' }, { value: 'annulees', label: 'Annulées' }];
const methods = [{ value: 'cb', label: 'Carte bancaire' }, { value: 'especes', label: 'Espèces' }, { value: 'virement', label: 'Virement' }];
const when = (s: string) => new Date(s).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });

function Badges({ b }: { b: Booking }) {
  const dead = isDead(b) && b.status === 'en_attente';
  return <span className="flex flex-wrap gap-1"><span className={`status bk-s-${dead ? 'annulee' : b.status}`}><i />{dead ? 'Paiement non abouti' : statusLabel[b.status]}</span><span className={`status bk-p-${b.payment_status}`}><i />{paymentLabel[b.payment_status]}</span></span>;
}

/** Every booking with its payments: deposit (30 %), balance cashed on arrival (70 %), cancellation and notes. */
export function Bookings() {
  const { data: bookings } = useSuspenseQuery(bookingsQuery());
  const { data: rooms } = useSuspenseQuery(roomsQuery());
  const [filter, setFilter] = useState<BookingFilter>('a_venir');
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const roomName = (id: string) => rooms.find((r) => r.id === id)?.title ?? 'Chambre supprimée';
  const day = today();
  const shown = bookings.filter((b) => filterOf(b, day) === filter).sort((a, b) => (filter === 'a_venir' ? a.check_in.localeCompare(b.check_in) : b.check_in.localeCompare(a.check_in)));
  const selected = bookings.find((b) => b.id === openId) ?? null;
  return (
    <>
      <PageHeading eyebrow="RÉSERVATIONS" title="Réservations & paiements" description="Suivez chaque séjour, l’acompte reçu et le solde encaissé à l’arrivée." action={<Button onClick={() => setAdding(true)} disabled={!rooms.length}><Plus />Ajouter une réservation</Button>} />
      <div className="room-tabs" role="tablist" aria-label="Filtrer les réservations">
        {filters.map((f) => <button key={f.value} type="button" role="tab" aria-selected={f.value === filter} onClick={() => setFilter(f.value)}>{f.label} ({bookings.filter((b) => filterOf(b, day) === f.value).length})</button>)}
      </div>
      <Panel>
        {shown.map((b) => (
          <button key={b.id} type="button" className="booking-row" onClick={() => setOpenId(b.id)}>
            <span><strong>{b.first_name} {b.last_name}</strong><small>{roomName(b.room_id)} · {b.guests} pers.</small></span>
            <span><strong>{frDate(b.check_in)} → {frDate(b.check_out)}</strong><small>{nightsBetween(b.check_in, b.check_out)} nuit(s)</small></span>
            <span><strong>{euros(b.total_cents)}</strong><small>Acompte {euros(b.deposit_cents)} · Solde {euros(b.balance_cents)}</small></span>
            <Badges b={b} />
          </button>
        ))}
        {!shown.length && <Empty title="Aucune réservation ici" description={filter === 'a_venir' ? 'Les prochaines réservations apparaîtront ici.' : 'Rien à afficher pour ce filtre.'} />}
      </Panel>
      <Dialog open={!!selected} onOpenChange={(open) => !open && setOpenId(null)}>
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-auto">
          {selected && <Detail key={selected.id + selected.updated_at} b={selected} room={roomName(selected.room_id)} />}
        </DialogContent>
      </Dialog>
      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-w-xl max-h-[88vh] overflow-auto">
          <DialogTitle>Ajouter une réservation</DialogTitle>
          <DialogDescription>Pour un séjour pris par téléphone ou sur place. L’acompte et le solde sont calculés automatiquement (30 % / 70 %).</DialogDescription>
          {adding && <NewBooking rooms={rooms} onDone={() => setAdding(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function useUpdate(id: string) {
  const query = useQueryClient();
  return useMutation({
    mutationFn: async ({ patch }: { patch: Patch; done: string }) => {
      const { error } = await supabase.from('bookings').update(patch).eq('id', id);
      if (error) throw new Error(error.message.includes('DATES_INDISPONIBLES') ? 'Ces dates ne sont plus libres pour cette chambre.' : 'Mise à jour impossible.');
    },
    onSuccess: (_, v) => toast.success(v.done),
    onError: (e) => toast.error(e.message),
    onSettled: () => query.invalidateQueries({ queryKey: ['cms', 'bookings'] }),
  });
}

function Detail({ b, room }: { b: Booking; room: string }) {
  const update = useUpdate(b.id);
  const [method, setMethod] = useState('cb');
  const [notes, setNotes] = useState(b.notes);
  const dead = isDead(b);
  const now = () => new Date().toISOString();
  const busy = update.isPending;
  return (
    <>
      <DialogTitle>{b.first_name} {b.last_name}</DialogTitle>
      <DialogDescription>{room} · du {frDate(b.check_in)} au {frDate(b.check_out)} · {nightsBetween(b.check_in, b.check_out)} nuit(s) · {b.guests} voyageur(s)</DialogDescription>
      <Badges b={b} />
      <dl className="message-detail">
        {b.email && <div><dt>E-mail</dt><dd><a className="underline" href={`mailto:${b.email}`}>{b.email}</a></dd></div>}
        {b.phone && <div><dt>Téléphone</dt><dd>{b.phone}</dd></div>}
        <div><dt>Prix total</dt><dd>{euros(b.total_cents)} ({euros(b.nightly_rate_cents)} la nuit)</dd></div>
        <div><dt>Acompte (30 %)</dt><dd>{euros(b.deposit_cents)} · {b.deposit_paid_at && b.payment_status !== 'non_paye' ? `reçu le ${when(b.deposit_paid_at)}${b.deposit_method ? `, ${methodLabel[b.deposit_method] ?? b.deposit_method}` : ''}` : 'non reçu'}{b.payment_status === 'rembourse' ? ' · remboursé' : ''}</dd></div>
        <div><dt>Solde (70 %)</dt><dd>{euros(b.balance_cents)} · {b.balance_paid_at && b.payment_status === 'solde_paye' ? `encaissé le ${when(b.balance_paid_at)}, ${methodLabel[b.balance_method] ?? b.balance_method}` : 'à régler à l’arrivée'}</dd></div>
        <div><dt>Créée le</dt><dd>{when(b.created_at)}</dd></div>
      </dl>
      {!dead && b.payment_status !== 'solde_paye' && b.payment_status !== 'rembourse' && (
        <div className="booking-pay">
          <Choice label="Moyen de paiement" value={method} onChange={setMethod} options={methods} />
          {b.payment_status === 'non_paye'
            ? <Button disabled={busy} onClick={() => update.mutate({ patch: { payment_status: 'acompte_paye', deposit_paid_at: now(), deposit_method: method, status: b.status === 'en_attente' ? 'confirmee' : b.status }, done: 'Acompte encaissé' })}><Banknote />Marquer l’acompte encaissé ({euros(b.deposit_cents)})</Button>
            : <Button disabled={busy} onClick={() => update.mutate({ patch: { payment_status: 'solde_paye', balance_paid_at: now(), balance_method: method }, done: 'Solde encaissé' })}><Banknote />Marquer le solde encaissé ({euros(b.balance_cents)})</Button>}
        </div>
      )}
      <label className="field"><span>Note interne</span><Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Heure d’arrivée, demandes particulières…" /></label>
      <div className="flex flex-wrap justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {b.status !== 'annulee' && <Button variant="destructive" disabled={busy} onClick={() => { if (window.confirm('Annuler cette réservation ? Les dates redeviennent disponibles.')) update.mutate({ patch: { status: 'annulee' }, done: 'Réservation annulée' }); }}><Ban />Annuler la réservation</Button>}
          {b.status === 'annulee' && (b.payment_status === 'acompte_paye' || b.payment_status === 'solde_paye') && <Button variant="outline" disabled={busy} onClick={() => { if (window.confirm('Noter les sommes reçues comme remboursées ? Le remboursement lui-même reste à faire auprès du client.')) update.mutate({ patch: { payment_status: 'rembourse', refunded_at: now() }, done: 'Noté comme remboursé' }); }}><Undo2 />Marquer comme remboursé</Button>}
          {b.status === 'confirmee' && b.check_in <= today() && <Button variant="outline" disabled={busy} onClick={() => update.mutate({ patch: { status: 'terminee' }, done: 'Séjour terminé' })}><Check />Séjour terminé</Button>}
        </div>
        <Button variant="outline" disabled={busy || notes === b.notes} onClick={() => update.mutate({ patch: { notes: notes.trim() }, done: 'Note enregistrée' })}><Save />Enregistrer la note</Button>
      </div>
    </>
  );
}

function NewBooking({ rooms, onDone }: { rooms: { id: string; title: string; nightly_rate_cents: number | null; capacity: number }[]; onDone: () => void }) {
  const query = useQueryClient();
  const [roomId, setRoomId] = useState(rooms[0]?.id ?? '');
  const room = rooms.find((r) => r.id === roomId);
  const [v, setV] = useState({ first: '', last: '', email: '', phone: '', checkIn: '', checkOut: '', guests: '2', rate: room?.nightly_rate_cents ? String(room.nightly_rate_cents / 100) : '' });
  const set = (k: keyof typeof v) => (value: string) => setV((x) => ({ ...x, [k]: value }));
  const rateCents = Math.round(Number.parseFloat(v.rate.replace(',', '.')) * 100);
  const valid = isDate(v.checkIn) && isDate(v.checkOut) && v.checkOut > v.checkIn && rateCents >= 0;
  const price = valid ? quote(rateCents, v.checkIn, v.checkOut) : null;
  const create = useMutation({
    mutationFn: async () => {
      if (!v.first.trim() || !v.last.trim()) throw new Error('Indiquez le prénom et le nom du client.');
      if (!price) throw new Error('Vérifiez les dates et le tarif par nuit.');
      const guests = Number.parseInt(v.guests, 10);
      if (!(guests >= 1)) throw new Error('Indiquez le nombre de voyageurs.');
      const { error } = await supabase.from('bookings').insert({ room_id: roomId, first_name: v.first.trim(), last_name: v.last.trim(), email: v.email.trim(), phone: v.phone.trim(), check_in: v.checkIn, check_out: v.checkOut, guests, nightly_rate_cents: rateCents, total_cents: price.total, status: 'confirmee' });
      if (error) throw new Error(error.message.includes('DATES_INDISPONIBLES') ? 'Ces dates sont déjà réservées ou bloquées pour cette chambre.' : 'Enregistrement impossible.');
    },
    onSuccess: () => { toast.success('Réservation ajoutée'); query.invalidateQueries({ queryKey: ['cms', 'bookings'] }); onDone(); },
    onError: (e) => toast.error(e.message),
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
      <Choice label="Chambre" value={roomId} onChange={(id) => { setRoomId(id); const r = rooms.find((x) => x.id === id); if (r?.nightly_rate_cents) set('rate')(String(r.nightly_rate_cents / 100)); }} options={rooms.map((r) => ({ value: r.id, label: r.title }))} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <Field label="Prénom" value={v.first} onChange={set('first')} required />
        <Field label="Nom" value={v.last} onChange={set('last')} required />
        <Field label="E-mail" type="email" value={v.email} onChange={set('email')} />
        <Field label="Téléphone" type="tel" value={v.phone} onChange={set('phone')} />
        <Field label="Arrivée" type="date" value={v.checkIn} onChange={set('checkIn')} required />
        <Field label="Départ" type="date" value={v.checkOut} onChange={set('checkOut')} required />
        <Field label="Voyageurs" type="number" value={v.guests} onChange={set('guests')} required />
        <Field label="Tarif par nuit (€)" value={v.rate} onChange={set('rate')} required />
      </div>
      {price && <p className="text-sm mb-4">{price.nights} nuit(s) · Total {euros(price.total)} · Acompte {euros(price.deposit)} · Solde {euros(price.balance)}</p>}
      <Button type="submit" disabled={create.isPending}>Ajouter la réservation</Button>
    </form>
  );
}
