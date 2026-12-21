import { createServerFn } from '@tanstack/react-start';
import { notifyOwner } from '@lovable.dev/email-js';
import { z } from 'zod';
import { cleanHtml } from './model';
import { contactSchema } from './contact';
import { publicDb } from './public-db.server';

export type PublicPage = {
  id: string; title: string; slug: string; content: string; template: string;
  meta_title: string; meta_description: string; featured_image: string | null;
  excerpt: string; gallery: string[]; price: string; amenities: string[];
};

export const getPublicSite = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ slug: z.string().optional(), post: z.boolean().optional() }))
  .handler(async ({ data: input }) => {
    const db = publicDb();
    const [s, m, r] = await Promise.all([
      db.from('site_settings').select('key,value'),
      db.from('menus').select('*').eq('is_visible', true).order('order_index'),
      db.from('pages').select('id,title,slug,excerpt,price,featured_image').eq('status', 'published').eq('template', 'room').order('order_index').limit(50),
    ]);
    if (s.error || m.error || r.error) throw new Error('Le site est temporairement indisponible.');
    const settings = Object.fromEntries(s.data.map((row) => [row.key, row.value])) as Record<string, string>;
    const slug = input.slug || settings['home_page'];
    let page: PublicPage | null = null;
    if (slug && input.post) {
      const p = await db.from('posts').select('*').eq('status', 'published').eq('slug', slug).maybeSingle();
      if (p.error) throw new Error('Impossible de charger ce contenu.');
      if (p.data) page = { id: p.data.id, title: p.data.title, slug: p.data.slug, content: cleanHtml(p.data.content), template: p.data.template, meta_title: p.data.meta_title, meta_description: p.data.meta_description, featured_image: p.data.featured_image, excerpt: '', gallery: [], price: '', amenities: [] };
    } else if (slug) {
      const p = await db.from('pages').select('*').eq('status', 'published').eq('slug', slug).maybeSingle();
      if (p.error) throw new Error('Impossible de charger ce contenu.');
      if (p.data) page = { id: p.data.id, title: p.data.title, slug: p.data.slug, content: cleanHtml(p.data.content), template: p.data.template, meta_title: p.data.meta_title, meta_description: p.data.meta_description, featured_image: p.data.featured_image, excerpt: p.data.excerpt, gallery: p.data.gallery, price: p.data.price, amenities: p.data.amenities };
    }
    const posts = await db.from('posts').select('id,title,slug,meta_description,published_at').eq('status', 'published').order('published_at', { ascending: false }).limit(100);
    // Alt texts written in the media library, keyed by image URL.
    const urls = [...new Set([...(page?.gallery ?? []), page?.featured_image, settings['hero_image'], ...r.data.map((room) => room.featured_image)].filter((u): u is string => !!u))].slice(0, 80);
    const alts: Record<string, string> = {};
    if (urls.length) {
      const media = await db.from('media_files').select('url,alt_text').in('url', urls);
      for (const file of media.data ?? []) if (file.alt_text) alts[file.url] = file.alt_text;
    }
    return { settings, menus: m.data, page, posts: posts.data ?? [], rooms: r.data, alts };
  });

export const sendContactMessage = createServerFn({ method: 'POST' })
  .inputValidator((input) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const { name, email, phone, dates, message, trap } = data;
    const id = crypto.randomUUID();
    const { error } = await publicDb().from('contact_messages').insert({ id, name, email, phone, dates, message });
    if (error) {
      console.error('contact message not stored', error.message);
      return { ok: false };
    }
    if (trap) return { ok: true }; // a bot: stored, not emailed
    const result = await notifyOwner(
      { subject: 'Nouveau message depuis le site Le Châtelet', text: `Nom : ${name}\nE-mail : ${email}\nTéléphone : ${phone || '—'}\nDates souhaitées : ${dates || '—'}\n\n${message}`, replyTo: email },
      { apiKey: process.env['LOVABLE_API_KEY'], idempotencyKey: `contact-${id}` },
    );
    console.log('owner notification', JSON.stringify(result));
    return { ok: true };
  });
