import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { cleanHtml, httpsUrl } from '@/lib/cms/model';
import type { PublicSiteData } from './head';
import { SiteShell } from './shell';
import { Gallery } from './gallery';
import { ContactForm } from './contact-form';
import { BookingWidget } from './booking';
import { euros } from '@/lib/booking/rules';

type Props = { data: PublicSiteData };

function Ornament() {
  return <span className="ch-ornament" aria-hidden="true"><i /><b /><i /></span>;
}

/** Displayed price: the text written in the admin, else the nightly rate. */
function priceOf(room: { price: string; nightly_rate_cents: number | null } | undefined) {
  return room?.price || (room?.nightly_rate_cents ? `${euros(room.nightly_rate_cents)} la nuit` : 'Tarif sur demande');
}

function RoomCards({ data, except }: { data: PublicSiteData; except?: string }) {
  const rooms = data.rooms.filter((r) => r.id !== except);
  return (
    <div className={`ch-rooms ch-rooms-${Math.min(rooms.length, 3)}`}>
      {rooms.map((room) => {
        const image = httpsUrl(room.featured_image);
        return (
          <Link key={room.id} to="/chambres/$slug" params={{ slug: room.slug }} className="ch-room-card">
            <span className="ch-room-photo">{image && <img src={image} alt={data.alts[image] || room.title} width={800} height={1000} loading="lazy" />}</span>
            <span className="ch-room-body">
              <strong>{room.title}</strong>
              {room.excerpt && <span>{room.excerpt}</span>}
              <span className="ch-room-foot"><em>{priceOf(room)}</em><span className="ch-link">Découvrir <ArrowRight size={15} /></span></span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function CallToAction({ data }: Props) {
  const { settings } = data;
  return (
    <section className="ch-cta">
      <Ornament />
      <h2>{settings['cta_title'] || 'Préparez votre séjour'}</h2>
      {settings['cta_text'] && <p>{settings['cta_text']}</p>}
      <Link to="/contact" className="ch-button ch-button-light">{settings['cta_button'] || 'Nous contacter'}</Link>
    </section>
  );
}

export function HomePage({ data }: Props) {
  const { settings, page } = data;
  const image = httpsUrl(settings['hero_image']);
  const video = httpsUrl(settings['hero_video']);
  const intro = httpsUrl(page?.featured_image);
  return (
    <SiteShell data={data} overlay>
      <section className="ch-hero">
        {image && <img className="ch-hero-media" src={image} alt="" width={1920} height={1280} fetchPriority="high" />}
        {video && <video className="ch-hero-media" src={video} {...(image ? { poster: image } : {})} autoPlay muted loop playsInline aria-hidden="true" />}
        <div className="ch-hero-text">
          <p className="ch-eyebrow">{settings['hero_eyebrow'] || 'Chambres d’hôtes & suites de prestige'}</p>
          <h1>{settings['hero_title'] || settings['site_name'] || 'Le Châtelet'}</h1>
          <Ornament />
          {settings['hero_subtitle'] && <p className="ch-hero-sub">{settings['hero_subtitle']}</p>}
          <Link to="/chambres" className="ch-button ch-button-light">{settings['hero_button'] || 'Découvrir les chambres'}</Link>
        </div>
      </section>
      {page && (
        <section className="ch-section ch-intro">
          {intro && <div className="ch-intro-photo"><img src={intro} alt={data.alts[intro] || page.title} width={900} height={1200} loading="lazy" /></div>}
          <div className="ch-intro-text">
            {page.excerpt && <p className="ch-eyebrow">{page.excerpt}</p>}
            <h2>{page.title}</h2>
            <Ornament />
            <div className="prose-content" dangerouslySetInnerHTML={{ __html: cleanHtml(page.content) }} />
            <Link to="/$slug" params={{ slug: 'domaine' }} className="ch-link">Découvrir le domaine <ArrowRight size={15} /></Link>
          </div>
        </section>
      )}
      {data.rooms.length > 0 && (
        <section className="ch-section ch-band">
          <div className="ch-heading">
            <p className="ch-eyebrow">Séjourner</p>
            <h2>{settings['rooms_title'] || 'Chambres & Suites'}</h2>
            <Ornament />
            {settings['rooms_intro'] && <p>{settings['rooms_intro']}</p>}
          </div>
          <RoomCards data={data} />
        </section>
      )}
      <CallToAction data={data} />
    </SiteShell>
  );
}

function PageHero({ eyebrow, title, lead, image, alt }: { eyebrow?: string; title: string; lead?: string; image?: string; alt?: string }) {
  return image ? (
    <section className="ch-pagehero">
      <img src={image} alt={alt || ''} width={1920} height={1080} fetchPriority="high" />
      <div>
        {eyebrow && <p className="ch-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {lead && <p>{lead}</p>}
      </div>
    </section>
  ) : (
    <section className="ch-pagehead">
      {eyebrow && <p className="ch-eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      <Ornament />
      {lead && <p>{lead}</p>}
    </section>
  );
}

export function RoomsPage({ data }: Props) {
  const { settings } = data;
  return (
    <SiteShell data={data}>
      <PageHero eyebrow="Séjourner au château" title={settings['rooms_title'] || 'Chambres & Suites'} {...(settings['rooms_intro'] ? { lead: settings['rooms_intro'] } : {})} />
      <section className="ch-section ch-section-tight">
        {data.rooms.length ? <RoomCards data={data} /> : <p className="ch-empty">Nos chambres seront présentées ici très bientôt.</p>}
      </section>
      <CallToAction data={data} />
    </SiteShell>
  );
}

export function RoomPage({ data }: Props) {
  const page = data.page;
  if (!page) return <MissingPage data={data} />;
  const image = httpsUrl(page.featured_image);
  return (
    <SiteShell data={data}>
      <PageHero eyebrow="Chambres & Suites" title={page.title} {...(page.excerpt ? { lead: page.excerpt } : {})} {...(image ? { image, alt: data.alts[image] || page.title } : {})} />
      <section className="ch-section ch-room">
        <div>
          <h2>La suite en détail</h2>
          <Ornament />
          <div className="prose-content" dangerouslySetInnerHTML={{ __html: cleanHtml(page.content) }} />
        </div>
        <aside className="ch-room-aside">
          <p className="ch-eyebrow">Tarif indicatif</p>
          <p className="ch-price">{priceOf(data.rooms.find((r) => r.id === page.id) ?? { price: page.price, nightly_rate_cents: null })}</p>
          {page.amenities.length > 0 && (
            <>
              <p className="ch-eyebrow">Équipements</p>
              <ul>{page.amenities.map((a) => <li key={a}><Check size={16} aria-hidden="true" />{a}</li>)}</ul>
            </>
          )}
          <a href="#reserver" className="ch-button">Réserver cette chambre</a>
        </aside>
      </section>
      {page.gallery.length > 0 && (
        <section className="ch-section ch-band">
          <div className="ch-heading"><p className="ch-eyebrow">Galerie</p><h2>{page.title} en images</h2><Ornament /></div>
          <Gallery images={page.gallery} alts={data.alts} label={page.title} />
        </section>
      )}
      <section id="reserver" className="ch-section ch-reserve">
        <div className="ch-heading"><p className="ch-eyebrow">Réservation directe</p><h2>Réserver {page.title}</h2><Ornament /></div>
        <BookingWidget data={data} roomId={page.id} />
      </section>
      {data.rooms.length > 1 && (
        <section className="ch-section">
          <div className="ch-heading"><p className="ch-eyebrow">À découvrir aussi</p><h2>Nos autres chambres</h2><Ornament /></div>
          <RoomCards data={data} except={page.id} />
        </section>
      )}
      <CallToAction data={data} />
    </SiteShell>
  );
}

export function ContentPage({ data, eyebrow }: Props & { eyebrow?: string }) {
  const page = data.page;
  if (!page) return <MissingPage data={data} />;
  const image = httpsUrl(page.featured_image);
  return (
    <SiteShell data={data}>
      <PageHero title={page.title} {...(eyebrow ? { eyebrow } : {})} {...(page.excerpt ? { lead: page.excerpt } : {})} {...(image ? { image, alt: data.alts[image] || page.title } : {})} />
      <article className={`ch-section ch-article ${page.template === 'wide' ? 'ch-article-wide' : ''}`}>
        <div className="prose-content" dangerouslySetInnerHTML={{ __html: cleanHtml(page.content) }} />
      </article>
      {page.gallery.length > 0 && (
        <section className="ch-section ch-band">
          <div className="ch-heading"><p className="ch-eyebrow">Galerie</p><h2>{page.title} en images</h2><Ornament /></div>
          <Gallery images={page.gallery} alts={data.alts} label={page.title} />
        </section>
      )}
      <CallToAction data={data} />
    </SiteShell>
  );
}

export function ContactPage({ data, room, dates }: Props & { room?: string; dates?: string }) {
  const { settings } = data;
  const phone = settings['phone'];
  const email = settings['contact_email'];
  const address = settings['address'];
  return (
    <SiteShell data={data}>
      <PageHero eyebrow="Nous écrire" title={settings['contact_title'] || 'Contact & réservation'} {...(settings['contact_intro'] ? { lead: settings['contact_intro'] } : {})} />
      <section className="ch-section ch-section-tight ch-contact">
        <div className="ch-contact-info">
          <h2>{settings['site_name'] || 'Le Châtelet'}</h2>
          <Ornament />
          {address && <p><MapPin size={18} aria-hidden="true" /><span className="ch-pre">{address}</span></p>}
          {phone && <p><Phone size={18} aria-hidden="true" /><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a></p>}
          {email && <p><Mail size={18} aria-hidden="true" /><a href={`mailto:${email}`}>{email}</a></p>}
          {settings['tagline'] && <p className="ch-contact-note">{settings['tagline']}</p>}
        </div>
        <ContactForm {...(room ? { room } : {})} {...(dates ? { dates } : {})} />
      </section>
    </SiteShell>
  );
}

export function ReservePage({ data, room }: Props & { room?: string }) {
  const { settings } = data;
  const chosen = data.rooms.find((r) => r.slug === room);
  return (
    <SiteShell data={data}>
      <PageHero eyebrow="Réservation directe" title={settings['booking_title'] || 'Réserver votre séjour'} {...(settings['booking_intro'] ? { lead: settings['booking_intro'] } : {})} />
      <section className="ch-section ch-section-tight ch-reserve">
        {data.rooms.length ? <BookingWidget data={data} choose {...(chosen ? { roomId: chosen.id } : {})} /> : <p className="ch-empty">Nos chambres seront présentées ici très bientôt.</p>}
      </section>
    </SiteShell>
  );
}

export function BlogPage({ data }: Props) {
  return (
    <SiteShell data={data}>
      <PageHero eyebrow="Le journal" title="Articles & actualités" />
      <section className="ch-section ch-section-tight ch-article">
        <div className="ch-blog">
          {data.posts.map((p) => (
            <Link key={p.id} to="/articles/$slug" params={{ slug: p.slug }}>
              <h2>{p.title}</h2>
              {p.meta_description && <p>{p.meta_description}</p>}
              <span className="ch-link">Lire l’article <ArrowRight size={15} /></span>
            </Link>
          ))}
          {!data.posts.length && <p className="ch-empty">Aucun article publié pour le moment.</p>}
        </div>
      </section>
    </SiteShell>
  );
}

export function MissingPage({ data }: Props) {
  return (
    <SiteShell data={data}>
      <section className="ch-pagehead ch-missing">
        <p className="ch-eyebrow">Page introuvable</p>
        <h1>Cette page n’est pas disponible.</h1>
        <Ornament />
        <p>Ce contenu n’existe pas ou n’est pas encore publié.</p>
        <Link to="/" className="ch-button">Retour à l’accueil</Link>
      </section>
    </SiteShell>
  );
}
