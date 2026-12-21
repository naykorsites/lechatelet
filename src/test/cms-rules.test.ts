import { describe,it,expect } from 'vitest';
import { cleanHtml,safeUrl,slugify,validSlug } from '@/lib/cms/model';
describe('CMS editorial rules',()=>{
 it('builds readable French slugs',()=>{expect(slugify('À propos de nous !')).toBe('a-propos-de-nous');});
 it('rejects invalid and reserved slugs',()=>{expect(validSlug('ma-page-2')).toBe(true);expect(validSlug('admin')).toBe(false);expect(validSlug('Page test')).toBe(false);});
 it('removes executable rich content but preserves images and headings',()=>{const html=cleanHtml('<h2>Bonjour</h2><script>alert(1)</script><img src="https://example.org/photo.jpg" onerror="alert(1)"><a href="javascript:alert(1)">lien</a>');expect(html).toContain('<h2>Bonjour</h2>');expect(html).toContain('https://example.org/photo.jpg');expect(html).not.toContain('script');expect(html).not.toContain('onerror');expect(html).not.toContain('javascript:');});
 it('blocks executable and protocol-relative menu links',()=>{expect(safeUrl('/a-propos')).toBe('/a-propos');expect(safeUrl('https://example.org')).toBe('https://example.org');expect(safeUrl('javascript:alert(1)')).toBe('#');expect(safeUrl('//evil.example')).toBe('#');});
});
