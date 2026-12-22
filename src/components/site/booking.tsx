import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { getAvailability } from '@/lib/booking/booking.functions';
import { dayPickable, euros, frDate, nightTaken, pickDay, quote, today } from '@/lib/booking/rules';
import { httpsUrl } from '@/lib/cms/model';
import { MonthGrid, monthStart } from '@/components/booking/month-grid';
import type { PublicSiteData } from './head';

/** Direct booking: room, live calendar, travellers and the price split (30 % deposit, 70 % on arrival), next to the Airbnb link. */
export function BookingWidget({ data, roomId, choose = false }: { data: PublicSiteData; roomId?: string; choose?: boolean }) {
  const rooms = data.rooms;
  const [selected, setSelected] = useState(roomId ?? rooms.find((r) => r.is_bookable && r.nightly_rate_cents)?.id ?? rooms[0]?.id ?? '');
  const [checkIn, setCheckIn] = useState<string | null>(null);
  const [checkOut, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState(2);
  const [offset, setOffset] = useState(0);
  const room = rooms.find((r) => r.id === selected);
  const rate = room?.is_bookable ? room.nightly_rate_cents : null;
  const load = useServerFn(getAvailability);
  const availability = useQuery({
    queryKey: ['availability', selected],
    queryFn: () => load({ data: { roomId: selected } }),
    enabled: !!rate,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  const from = today();
  const taken = availability.data?.taken ?? [];
  const ready = availability.isSuccess;
  const capacity = Math.max(1, room?.capacity ?? 1);
  const people = Math.min(guests, capacity);
  const airbnb = httpsUrl(room?.airbnb_url) || httpsUrl(data.settings['airbnb_url']);
  const price = rate && checkIn && checkOut ? quote(rate, checkIn, checkOut) : null;
  const stillFree = !checkIn || !checkOut || !taken.some((r) => r.start < checkOut && r.end > checkIn);

  function pick(roomChoice: string) {
    setSelected(roomChoice);
    setCheckIn(null);
    setCheckOut(null);
  }
  function dayState(d: string) {
    const free = d >= from && !nightTaken(d, taken);
    const pickable = ready && dayPickable(d, taken, from, checkIn, checkOut);
    const classes = [
      d === checkIn || d === checkOut ? 'bk-selected' : '',
      checkIn && checkOut && d > checkIn && d < checkOut ? 'bk-between' : '',
      !free && d >= from ? 'bk-taken' : '',
      d === from ? 'bk-today' : '',
    ].join(' ');
    return { className: classes, disabled: !pickable, label: d === checkIn ? 'arrivée' : d === checkOut ? 'départ' : free ? 'disponible' : 'indisponible' };
  }
  function onDay(d: string) {
    const next = pickDay(d, taken, checkIn, checkOut);
    setCheckIn(next.checkIn);
    setCheckOut(next.checkOut);
  }

  return (
    <div className="ch-booking">
      <div className="ch-booking-main">
        {choose && (
          <fieldset className="ch-booking-rooms">
            <legend className="ch-eyebrow">1 · Votre chambre</legend>
            {rooms.map((r) => (
              <button key={r.id} type="button" aria-pressed={r.id === selected} onClick={() => pick(r.id)}>
                <strong>{r.title}</strong>
                <span>{r.is_bookable && r.nightly_rate_cents ? `${euros(r.nightly_rate_cents)} la nuit · ${r.capacity} pers. max` : 'Tarif sur demande'}</span>
              </button>
            ))}
          </fieldset>
        )}
        {rate ? (
          <>
            <div className="ch-booking-cal">
              <div className="ch-booking-nav">
                <p className="ch-eyebrow">{choose ? '2 · ' : ''}Vos dates</p>
                <span>
                  <button type="button" aria-label="Mois précédents" disabled={offset === 0} onClick={() => setOffset(offset - 1)}><ChevronLeft size={20} /></button>
                  <button type="button" aria-label="Mois suivants" disabled={offset >= 17} onClick={() => setOffset(offset + 1)}><ChevronRight size={20} /></button>
                </span>
              </div>
              <div className="ch-booking-months" aria-busy={!ready}>
                <MonthGrid month={monthStart(from, offset)} day={dayState} onDay={onDay} />
                <MonthGrid month={monthStart(from, offset + 1)} day={dayState} onDay={onDay} />
              </div>
              <p className="ch-booking-legend" role="status">
                {availability.isError ? 'Les disponibilités ne peuvent pas être affichées pour le moment. Merci de réessayer dans un instant.'
                  : !ready ? 'Chargement des disponibilités…'
                  : !checkIn ? 'Choisissez votre date d’arrivée. Les dates barrées ne sont pas disponibles.'
                  : !checkOut ? `Arrivée le ${frDate(checkIn)}. Choisissez maintenant votre date de départ.`
                  : `Du ${frDate(checkIn)} au ${frDate(checkOut)}.`}
              </p>
            </div>
            <div className="ch-booking-guests">
              <p className="ch-eyebrow">{choose ? '3 · ' : ''}Voyageurs</p>
              <span>
                <button type="button" aria-label="Un voyageur de moins" disabled={people <= 1} onClick={() => setGuests(people - 1)}><Minus size={16} /></button>
                <output aria-live="polite">{people} {people > 1 ? 'personnes' : 'personne'}</output>
                <button type="button" aria-label="Un voyageur de plus" disabled={people >= capacity} onClick={() => setGuests(people + 1)}><Plus size={16} /></button>
              </span>
              <small>{capacity} {capacity > 1 ? 'personnes' : 'personne'} maximum</small>
            </div>
          </>
        ) : (
          <p className="ch-booking-off">{room ? `Le tarif de ${room.title} est communiqué sur demande : écrivez-nous pour connaître les disponibilités.` : 'Choisissez une chambre.'}</p>
        )}
      </div>
      <aside className="ch-booking-summary">
        <p className="ch-eyebrow">Votre séjour</p>
        <h3>{room?.title ?? 'Votre chambre'}</h3>
        {price && checkIn && checkOut ? (
          <>
            <p className="ch-booking-dates">Du {frDate(checkIn)} au {frDate(checkOut)}<br />{people} {people > 1 ? 'personnes' : 'personne'}</p>
            <dl>
              <div><dt>{euros(rate ?? 0)} × {price.nights} {price.nights > 1 ? 'nuits' : 'nuit'}</dt><dd>{euros(price.total)}</dd></div>
              <div className="ch-booking-total"><dt>Prix total</dt><dd>{euros(price.total)}</dd></div>
              <div><dt>Acompte à la réservation (30 %)</dt><dd>{euros(price.deposit)}</dd></div>
              <div><dt>Solde à régler à l’arrivée (70 %)</dt><dd>{euros(price.balance)}</dd></div>
            </dl>
            {stillFree
              ? <Link to="/contact" search={{ chambre: room?.title ?? '', dates: `Du ${frDate(checkIn)} au ${frDate(checkOut)}, ${people} ${people > 1 ? 'personnes' : 'personne'}` }} className="ch-button">Demander ces dates</Link>
              : <p className="ch-form-error" role="alert">Ces dates viennent d’être réservées. Merci d’en choisir d’autres.</p>}
            <p className="ch-booking-note">Nous vous confirmons la réservation par retour ; l’acompte de 30 % vous est alors demandé.</p>
          </>
        ) : (
          <p className="ch-booking-dates">{rate ? `${euros(rate)} la nuit. Choisissez vos dates pour voir le prix total, l’acompte et le solde.` : 'Tarif sur demande.'}</p>
        )}
        {!rate && <Link to="/contact" search={{ chambre: room?.title ?? '' }} className="ch-button">Nous écrire</Link>}
        {airbnb && <a className="ch-button ch-button-ghost" href={airbnb} target="_blank" rel="noopener noreferrer">Ou réserver via Airbnb</a>}
      </aside>
    </div>
  );
}
