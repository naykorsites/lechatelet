/** Booking rules shared by the public site and the admin. Dates are 'YYYY-MM-DD' strings; a stay covers the nights [check-in, check-out). */
export type Range = { start: string; end: string };

const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(ms(s));
export function addDays(d: string, n: number) {
  const t = new Date(ms(d));
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
export const nightsBetween = (checkIn: string, checkOut: string) => Math.round((ms(checkOut) - ms(checkIn)) / 86_400_000);

/** Calendar day in France of an instant, so that encaissements fall on the right day. */
export function parisDate(at: string | Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at));
}
export const today = () => parisDate(new Date());

/** 30 % deposit paid at booking, rounded to the cent; the balance is the rest, due on arrival. */
export function depositOf(totalCents: number) {
  return Math.floor((totalCents * 3 + 5) / 10);
}
export function quote(rateCents: number, checkIn: string, checkOut: string) {
  const nights = Math.max(0, nightsBetween(checkIn, checkOut));
  const total = nights * rateCents;
  const deposit = depositOf(total);
  return { nights, total, deposit, balance: total - deposit };
}

export const nightTaken = (day: string, taken: Range[]) => taken.some((r) => r.start <= day && day < r.end);
export const rangeFree = (checkIn: string, checkOut: string, taken: Range[]) => checkOut > checkIn && !taken.some((r) => r.start < checkOut && r.end > checkIn);

/** Whether a visitor may click `day`: as a departure when an arrival is chosen, otherwise as an arrival. */
export function dayPickable(day: string, taken: Range[], from: string, checkIn: string | null, checkOut: string | null) {
  if (checkIn && !checkOut && day > checkIn && rangeFree(checkIn, day, taken)) return true;
  return day >= from && !nightTaken(day, taken);
}
export function pickDay(day: string, taken: Range[], checkIn: string | null, checkOut: string | null): { checkIn: string | null; checkOut: string | null } {
  if (checkIn && !checkOut && day > checkIn && rangeFree(checkIn, day, taken)) return { checkIn, checkOut: day };
  return { checkIn: day, checkOut: null };
}

export const euros = (cents: number) => (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
export const frDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const frShort = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export type BookingStatus = 'en_attente' | 'confirmee' | 'annulee' | 'terminee';
export type PaymentStatus = 'non_paye' | 'acompte_paye' | 'solde_paye' | 'rembourse';
export const statusLabel: Record<BookingStatus, string> = { en_attente: 'En attente', confirmee: 'Confirmée', annulee: 'Annulée', terminee: 'Terminée' };
export const paymentLabel: Record<PaymentStatus, string> = { non_paye: 'Non payé', acompte_paye: 'Acompte payé', solde_paye: 'Solde payé', rembourse: 'Remboursé' };
export const methodLabel: Record<string, string> = { stripe: 'Stripe (en ligne)', cb: 'Carte bancaire', especes: 'Espèces', virement: 'Virement' };

export type BookingLike = {
  id: string; first_name: string; last_name: string; room_id: string; check_in: string; check_out: string; guests: number;
  deposit_cents: number; balance_cents: number; status: BookingStatus; payment_status: PaymentStatus;
  deposit_paid_at: string | null; deposit_method: string; balance_paid_at: string | null; balance_method: string; expires_at: string | null;
};

/** A booking that no longer holds its dates: cancelled, or an online payment that was never completed. */
export const isDead = (b: Pick<BookingLike, 'status' | 'expires_at'>, now = Date.now()) => b.status === 'annulee' || (b.status === 'en_attente' && !!b.expires_at && Date.parse(b.expires_at) <= now);
export type BookingFilter = 'a_venir' | 'passees' | 'annulees';
export function filterOf(b: Pick<BookingLike, 'status' | 'expires_at' | 'check_out'>, day = today()): BookingFilter {
  if (isDead(b)) return 'annulees';
  return b.check_out >= day ? 'a_venir' : 'passees';
}

export type PeriodKind = 'mois' | 'trimestre' | 'annee';
/** Period as [start, end) dates; `index` is the month (1-12) or the quarter (1-4), ignored for a year. */
export function periodOf(kind: PeriodKind, year: number, index: number): Range {
  const d = (y: number, m: number) => `${y + Math.floor((m - 1) / 12)}-${String(((m - 1) % 12) + 1).padStart(2, '0')}-01`;
  if (kind === 'annee') return { start: d(year, 1), end: d(year + 1, 1) };
  if (kind === 'trimestre') return { start: d(year, index * 3 - 2), end: d(year, index * 3 + 1) };
  return { start: d(year, index), end: d(year, index + 1) };
}

export type LedgerLine = { date: string; client: string; room: string; checkIn: string; checkOut: string; nights: number; guests: number; method: string; deposit: number; balance: number; total: number };
/**
 * Money actually received in a period: deposits and balances, each on the day it was cashed.
 * Refunded deposits are left out. Stays and nights count confirmed or finished stays arriving in the period.
 */
export function ledger(bookings: BookingLike[], period: Range, roomName: (id: string) => string) {
  const inPeriod = (d: string) => d >= period.start && d < period.end;
  const lines: LedgerLine[] = [];
  for (const b of bookings) {
    const base = { client: `${b.last_name} ${b.first_name}`.trim(), room: roomName(b.room_id), checkIn: b.check_in, checkOut: b.check_out, nights: nightsBetween(b.check_in, b.check_out), guests: b.guests };
    if (b.deposit_paid_at && b.payment_status !== 'rembourse' && b.payment_status !== 'non_paye') {
      const date = parisDate(b.deposit_paid_at);
      if (inPeriod(date)) lines.push({ ...base, date, method: b.deposit_method, deposit: b.deposit_cents, balance: 0, total: b.deposit_cents });
    }
    if (b.balance_paid_at && b.payment_status === 'solde_paye') {
      const date = parisDate(b.balance_paid_at);
      if (inPeriod(date)) lines.push({ ...base, date, method: b.balance_method, deposit: 0, balance: b.balance_cents, total: b.balance_cents });
    }
  }
  lines.sort((a, b) => a.date.localeCompare(b.date) || a.client.localeCompare(b.client));
  const stays = bookings.filter((b) => (b.status === 'confirmee' || b.status === 'terminee') && inPeriod(b.check_in));
  return {
    lines,
    revenue: lines.reduce((s, l) => s + l.total, 0),
    deposits: lines.reduce((s, l) => s + l.deposit, 0),
    balances: lines.reduce((s, l) => s + l.balance, 0),
    stays: stays.length,
    nights: stays.reduce((s, b) => s + nightsBetween(b.check_in, b.check_out), 0),
    guestNights: stays.reduce((s, b) => s + nightsBetween(b.check_in, b.check_out) * b.guests, 0),
  };
}

const cell = (v: string | number) => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // never let a spreadsheet run a cell as a formula
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const amount = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');
/** CSV for French spreadsheets: semicolons, comma decimals, one line per encaissement and a total line. */
export function ledgerCsv(result: ReturnType<typeof ledger>) {
  const rows: (string | number)[][] = [['Date d’encaissement', 'Client', 'Chambre', 'Arrivée', 'Départ', 'Nuits', 'Voyageurs', 'Moyen de paiement', 'Acompte (€)', 'Solde (€)', 'Total encaissé (€)']];
  for (const l of result.lines) rows.push([l.date.split('-').reverse().join('/'), l.client, l.room, l.checkIn.split('-').reverse().join('/'), l.checkOut.split('-').reverse().join('/'), l.nights, l.guests, methodLabel[l.method] ?? l.method, amount(l.deposit), amount(l.balance), amount(l.total)]);
  rows.push(['TOTAL', '', '', '', '', '', '', '', amount(result.deposits), amount(result.balances), amount(result.revenue)]);
  return `\uFEFF${rows.map((r) => r.map(cell).join(';')).join('\r\n')}\r\n`;
}
