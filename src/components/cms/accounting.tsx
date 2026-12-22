import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { bookingsQuery, roomsQuery } from '@/lib/booking/queries';
import { euros, ledger, ledgerCsv, methodLabel, periodOf, today, type PeriodKind } from '@/lib/booking/rules';
import { Button } from '@/components/ui/button';
import { PageHeading, Panel, Empty, Choice } from './common';

const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const fr = (d: string) => d.split('-').reverse().join('/');

/** Money received per month, quarter or year, line by line, with a CSV export for the URSSAF declaration. */
export function Accounting() {
  const { data: bookings } = useSuspenseQuery(bookingsQuery());
  const { data: rooms } = useSuspenseQuery(roomsQuery());
  const now = today();
  const thisYear = Number(now.slice(0, 4));
  const thisMonth = Number(now.slice(5, 7));
  const [kind, setKind] = useState<PeriodKind>('mois');
  const [year, setYear] = useState(thisYear);
  const [index, setIndex] = useState(thisMonth);
  const firstYear = Math.min(thisYear - 1, ...bookings.map((b) => Number(b.check_in.slice(0, 4))));
  const years = Array.from({ length: thisYear + 1 - firstYear + 1 }, (_, i) => firstYear + i);
  const period = periodOf(kind, year, index);
  const result = ledger(bookings, period, (id) => rooms.find((r) => r.id === id)?.title ?? 'Chambre supprimée');
  const label = kind === 'annee' ? `Année ${year}` : kind === 'trimestre' ? `${index}ᵉ trimestre ${year}` : `${months[index - 1] ?? ''} ${year}`;
  function changeKind(next: string) {
    const k = next as PeriodKind;
    setKind(k);
    setIndex(k === 'mois' ? thisMonth : k === 'trimestre' ? Math.ceil(thisMonth / 3) : 1);
  }
  function exportCsv() {
    const url = URL.createObjectURL(new Blob([ledgerCsv(result)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `encaissements-${kind === 'annee' ? year : `${year}-${kind === 'trimestre' ? `T${index}` : String(index).padStart(2, '0')}`}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
  return (
    <>
      <PageHeading eyebrow="RÉSERVATIONS" title="Comptabilité & déclaration URSSAF" description="Le chiffre d’affaires réellement encaissé sur la période, prêt à être déclaré." action={<Button onClick={exportCsv}><Download />Exporter en CSV</Button>} />
      <div className="accounting-filters">
        <Choice label="Période" value={kind} onChange={changeKind} options={[{ value: 'mois', label: 'Mois' }, { value: 'trimestre', label: 'Trimestre' }, { value: 'annee', label: 'Année' }]} />
        {kind === 'mois' && <Choice label="Mois" value={String(index)} onChange={(v) => setIndex(Number(v))} options={months.map((m, i) => ({ value: String(i + 1), label: m }))} />}
        {kind === 'trimestre' && <Choice label="Trimestre" value={String(index)} onChange={(v) => setIndex(Number(v))} options={[1, 2, 3, 4].map((q) => ({ value: String(q), label: `${q}ᵉ trimestre` }))} />}
        <Choice label="Année" value={String(year)} onChange={(v) => setYear(Number(v))} options={years.map((y) => ({ value: String(y), label: String(y) }))} />
      </div>
      <div className="stats-grid accounting-stats">
        <div className="stat-card"><div className="stat-number">{euros(result.revenue)}</div><p>Chiffre d’affaires encaissé · {label}</p><p>Acomptes {euros(result.deposits)} · Soldes {euros(result.balances)}</p></div>
        <div className="stat-card"><div className="stat-number">{result.nights}<span>nuitées</span></div><p>Nuits louées (séjours arrivés sur la période)</p><p>{result.guestNights} nuitées-personnes</p></div>
        <div className="stat-card"><div className="stat-number">{result.stays}<span>séjours</span></div><p>Séjours confirmés ou terminés arrivés sur la période</p></div>
      </div>
      <Panel title={`Détail des encaissements · ${label}`}>
        {result.lines.length ? (
          <div className="overflow-x-auto">
            <table className="ledger">
              <thead><tr><th>Date d’encaissement</th><th>Client</th><th>Chambre</th><th>Moyen</th><th className="num">Acompte</th><th className="num">Solde</th><th className="num">Total encaissé</th></tr></thead>
              <tbody>
                {result.lines.map((l, i) => <tr key={`${l.date}-${l.client}-${i}`}><td>{fr(l.date)}</td><td>{l.client}</td><td>{l.room}</td><td>{methodLabel[l.method] ?? l.method}</td><td className="num">{l.deposit ? euros(l.deposit) : '—'}</td><td className="num">{l.balance ? euros(l.balance) : '—'}</td><td className="num">{euros(l.total)}</td></tr>)}
              </tbody>
              <tfoot><tr><td colSpan={4}>Total</td><td className="num">{euros(result.deposits)}</td><td className="num">{euros(result.balances)}</td><td className="num">{euros(result.revenue)}</td></tr></tfoot>
            </table>
          </div>
        ) : <Empty title="Aucun encaissement sur cette période" description="Les acomptes et les soldes apparaissent ici à la date où ils sont encaissés." />}
      </Panel>
      <p className="text-sm text-muted-foreground mt-6">Les acomptes remboursés ne sont pas comptés. Chaque montant est rattaché au jour de son encaissement (heure de Paris).</p>
    </>
  );
}
