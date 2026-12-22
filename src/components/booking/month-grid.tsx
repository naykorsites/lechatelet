import { addDays } from '@/lib/booking/rules';

export type DayState = { className?: string; disabled?: boolean; label?: string };
const weekdays = ['lu', 'ma', 'me', 'je', 've', 'sa', 'di'];

/** First day of the month `offset` months after the month of `day`. */
export function monthStart(day: string, offset = 0) {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7)) - 1 + offset;
  return `${y + Math.floor(m / 12)}-${String((((m % 12) + 12) % 12) + 1).padStart(2, '0')}-01`;
}

/** One month of day buttons, weeks starting on Monday; the caller decides how each day looks and behaves. */
export function MonthGrid({ month, day, onDay }: { month: string; day: (d: string) => DayState; onDay: (d: string) => void }) {
  const first = new Date(`${month}T12:00:00Z`);
  const lead = (first.getUTCDay() + 6) % 7;
  const next = monthStart(month, 1);
  const days: string[] = [];
  for (let d = month; d < next; d = addDays(d, 1)) days.push(d);
  const title = first.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <div className="bk-month" role="group" aria-label={title}>
      <p className="bk-month-title">{title}</p>
      <div className="bk-grid">
        {weekdays.map((w) => <span key={w} className="bk-weekday" aria-hidden="true">{w}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {days.map((d) => {
          const s = day(d);
          const long = new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
          return <button key={d} type="button" className={`bk-day ${s.className ?? ''}`} disabled={s.disabled} aria-label={s.label ? `${long}, ${s.label}` : long} onClick={() => onDay(d)}>{Number(d.slice(8))}</button>;
        })}
      </div>
    </div>
  );
}
