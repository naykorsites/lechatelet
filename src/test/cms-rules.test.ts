import { describe,it,expect } from 'vitest';
import { cleanHtml,safeUrl,slugify,validSlug } from '@/lib/cms/model';
describe('CMS editorial rules',()=>{
 it('builds readable French slugs',()=>{expect(slugify('À propos de nous !')).toBe('a-propos-de-nous');});
 it('rejects invalid and reserved slugs',()=>{expect(validSlug('ma-page-2')).toBe(true);expect(validSlug('admin')).toBe(false);expect(validSlug('Page test')).toBe(false);});
 it('removes executable rich content but preserves images and headings',()=>{const html=cleanHtml('<h2>Bonjour</h2><script>alert(1)</script><img src="https://example.org/photo.jpg" onerror="alert(1)"><a href="javascript:alert(1)">lien</a>');expect(html).toContain('<h2>Bonjour</h2>');expect(html).toContain('https://example.org/photo.jpg');expect(html).not.toContain('script');expect(html).not.toContain('onerror');expect(html).not.toContain('javascript:');});
 it('blocks executable and protocol-relative menu links',()=>{expect(safeUrl('/a-propos')).toBe('/a-propos');expect(safeUrl('https://example.org')).toBe('https://example.org');expect(safeUrl('javascript:alert(1)')).toBe('#');expect(safeUrl('//evil.example')).toBe('#');});
});

import { contactSchema } from '@/lib/cms/contact';
describe('Contact form rules',()=>{
 const valid={name:'Claire Martin',email:'claire@example.org',message:'Bonjour, avez-vous une suite libre ?'};
 it('accepts a message with name, email and text, phone and dates being optional',()=>{const r=contactSchema.parse(valid);expect(r.phone).toBe('');expect(r.dates).toBe('');});
 it('rejects a missing name, an invalid email or an empty message',()=>{expect(contactSchema.safeParse({...valid,name:'  '}).success).toBe(false);expect(contactSchema.safeParse({...valid,email:'claire@'}).success).toBe(false);expect(contactSchema.safeParse({...valid,message:''}).success).toBe(false);});
 it('reserves the rooms listing address',()=>{expect(validSlug('chambres')).toBe(false);});
});

import { depositOf, quote, rangeFree, dayPickable, pickDay, periodOf, ledger, ledgerCsv, filterOf, type BookingLike } from '@/lib/booking/rules';
describe('Booking rules',()=>{
 it('charges nights × nightly rate, 30 % as deposit and 70 % on arrival',()=>{expect(quote(18000,'2027-06-12','2027-06-15')).toEqual({nights:3,total:54000,deposit:16200,balance:37800});});
 it('rounds the deposit to the cent and keeps deposit + balance equal to the total',()=>{expect(depositOf(9995)).toBe(2999);const q=quote(9995,'2027-01-01','2027-01-02');expect(q.deposit+q.balance).toBe(9995);});
 const taken=[{start:'2027-06-10',end:'2027-06-12'}];
 it('refuses a stay that overlaps taken nights but allows leaving the day another stay starts',()=>{expect(rangeFree('2027-06-08','2027-06-10',taken)).toBe(true);expect(rangeFree('2027-06-09','2027-06-11',taken)).toBe(false);expect(rangeFree('2027-06-12','2027-06-13',taken)).toBe(true);});
 it('lets a visitor pick only free nights, and a departure only when every night before it is free',()=>{expect(dayPickable('2027-06-10',taken,'2027-06-01',null,null)).toBe(false);expect(dayPickable('2027-05-31',taken,'2027-06-01',null,null)).toBe(false);expect(dayPickable('2027-06-10',taken,'2027-06-01','2027-06-08',null)).toBe(true);expect(pickDay('2027-06-10',taken,'2027-06-08',null)).toEqual({checkIn:'2027-06-08',checkOut:'2027-06-10'});expect(pickDay('2027-06-13',taken,'2027-06-08',null)).toEqual({checkIn:'2027-06-13',checkOut:null});});
 const b=(o:Partial<BookingLike>):BookingLike=>({id:'1',first_name:'Claire',last_name:'Martin',room_id:'r',check_in:'2027-03-30',check_out:'2027-04-02',guests:2,deposit_cents:16200,balance_cents:37800,status:'confirmee',payment_status:'solde_paye',deposit_paid_at:'2027-02-10T10:00:00Z',deposit_method:'stripe',balance_paid_at:'2027-03-30T16:00:00Z',balance_method:'especes',expires_at:null,...o});
 it('counts revenue when it is cashed: deposit and balance each in their own period',()=>{const feb=ledger([b({})],periodOf('mois',2027,2),()=> 'Suite');expect(feb.revenue).toBe(16200);expect(feb.stays).toBe(0);const q1=ledger([b({})],periodOf('trimestre',2027,1),()=> 'Suite');expect(q1.revenue).toBe(54000);expect(q1.stays).toBe(1);expect(q1.nights).toBe(3);expect(q1.lines).toHaveLength(2);expect(ledger([b({})],periodOf('annee',2026,1),()=> 'Suite').revenue).toBe(0);});
 it('leaves refunded deposits and unpaid bookings out of revenue',()=>{expect(ledger([b({payment_status:'rembourse',status:'annulee'}),b({payment_status:'non_paye',deposit_paid_at:null,balance_paid_at:null})],periodOf('annee',2027,1),()=> 'Suite').revenue).toBe(0);});
 it('attaches a late-evening payment to the French calendar day',()=>{expect(ledger([b({deposit_paid_at:'2027-01-31T23:30:00Z',payment_status:'acompte_paye',balance_paid_at:null})],periodOf('mois',2027,2),()=> 'Suite').revenue).toBe(16200);});
 it('exports one line per payment plus a total, safe for spreadsheets',()=>{const csv=ledgerCsv(ledger([b({last_name:'=HACK'})],periodOf('annee',2027,1),()=> 'Suite'));const lines=csv.trim().split('\r\n');expect(lines).toHaveLength(4);expect(lines[1]).toContain("'=HACK Claire");expect(lines[1]).toContain('162,00');expect(lines[3]).toContain('540,00');});
 it('sorts bookings into upcoming, past and cancelled',()=>{expect(filterOf({status:'confirmee',expires_at:null,check_out:'2027-04-02'},'2027-04-01')).toBe('a_venir');expect(filterOf({status:'terminee',expires_at:null,check_out:'2027-04-02'},'2027-04-03')).toBe('passees');expect(filterOf({status:'annulee',expires_at:null,check_out:'2027-04-02'},'2027-04-01')).toBe('annulees');});
 it('reserves the booking page address',()=>{expect(validSlug('reserver')).toBe(false);});
});
