import { useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Menu, X } from 'lucide-react';
import { httpsUrl, safeUrl } from '@/lib/cms/model';
import type { PublicSiteData } from './head';

/** Public header and footer around every visitor page; `overlay` lays the header over a full-height hero. */
export function SiteShell({ data, overlay = false, children }: { data: PublicSiteData; overlay?: boolean; children: ReactNode }) {
  const { settings, menus } = data;
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (r) => r.location.pathname });
  const name = settings['site_name'] || 'Le Châtelet';
  const logo = httpsUrl(settings['logo']);
  const header = menus.filter((m) => m.location === 'header');
  const footer = menus.filter((m) => m.location === 'footer');
  const active = (url: string) => (url === '/' ? path === '/' : path === url || path.startsWith(`${url}/`));
  const socials = (['instagram', 'facebook', 'linkedin'] as const).filter((s) => httpsUrl(settings[`social_${s}`]));
  return (
    <div className="chatelet">
      <header className={`ch-header ${overlay ? 'ch-header-overlay' : ''} ${open ? 'ch-header-open' : ''}`}>
        <Link to="/" className="ch-brand" onClick={() => setOpen(false)}>
          {logo ? <img src={logo} alt={name} width={150} height={48} /> : name}
        </Link>
        <nav id="ch-nav" className="ch-nav" aria-label="Navigation principale">
          {header.map((m) => (
            <a key={m.id} href={safeUrl(m.url)} aria-current={active(m.url) ? 'page' : undefined}>{m.label}</a>
          ))}
          <Link to="/reserver" className="ch-nav-cta" onClick={() => setOpen(false)}>Réserver</Link>
        </nav>
        <button type="button" className="ch-burger" aria-expanded={open} aria-controls="ch-nav" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>
      <main>{children}</main>
      <footer className="ch-footer">
        <div className="ch-footer-grid">
          <div>
            <p className="ch-footer-name">{name}</p>
            {settings['tagline'] && <p>{settings['tagline']}</p>}
          </div>
          <nav aria-label="Navigation du pied de page">
            <p className="ch-eyebrow">Découvrir</p>
            {footer.map((m) => <a key={m.id} href={safeUrl(m.url)}>{m.label}</a>)}
          </nav>
          <div>
            <p className="ch-eyebrow">Contact</p>
            {settings['address'] && <p className="ch-pre">{settings['address']}</p>}
            {settings['phone'] && <a href={`tel:${settings['phone'].replace(/[^+\d]/g, '')}`}>{settings['phone']}</a>}
            {settings['contact_email'] && <a href={`mailto:${settings['contact_email']}`}>{settings['contact_email']}</a>}
            <Link to="/contact">Écrire au domaine</Link>
            {socials.map((s) => <a key={s} className="ch-cap" href={httpsUrl(settings[`social_${s}`])} target="_blank" rel="noopener noreferrer">{s}</a>)}
          </div>
        </div>
        <div className="ch-footer-base">
          <span>© {name}</span>
          <Link to="/admin">Administration</Link>
        </div>
      </footer>
    </div>
  );
}
