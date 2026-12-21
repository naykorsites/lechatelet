import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { httpsUrl } from '@/lib/cms/model';

/** Photo grid that opens each photo in a full-screen viewer. */
export function Gallery({ images, alts, label }: { images: string[]; alts: Record<string, string>; label: string }) {
  const photos = images.filter((u) => httpsUrl(u));
  const [index, setIndex] = useState<number | null>(null);
  const count = photos.length;
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') setIndex((i) => (i === null ? i : (i + 1) % count));
      if (e.key === 'ArrowLeft') setIndex((i) => (i === null ? i : (i - 1 + count) % count));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count]);
  if (!count) return null;
  const current = index === null ? undefined : photos[index];
  return (
    <>
      <div className="ch-gallery">
        {photos.map((url, i) => (
          <button key={url} type="button" onClick={() => setIndex(i)} aria-label={`Agrandir la photo ${i + 1} sur ${count} : ${alts[url] || label}`}>
            <img src={url} alt={alts[url] || `${label}, photo ${i + 1}`} width={800} height={600} loading="lazy" />
          </button>
        ))}
      </div>
      {current && index !== null && (
        <div className="ch-lightbox" role="dialog" aria-modal="true" aria-label={`${label} : photo ${index + 1} sur ${count}`} onClick={() => setIndex(null)}>
          <button type="button" className="ch-lightbox-close" aria-label="Fermer" autoFocus onClick={() => setIndex(null)}><X size={26} /></button>
          {count > 1 && <button type="button" className="ch-lightbox-prev" aria-label="Photo précédente" onClick={(e) => { e.stopPropagation(); setIndex((index - 1 + count) % count); }}><ChevronLeft size={30} /></button>}
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={current} alt={alts[current] || `${label}, photo ${index + 1}`} />
            {alts[current] && <figcaption>{alts[current]}</figcaption>}
          </figure>
          {count > 1 && <button type="button" className="ch-lightbox-next" aria-label="Photo suivante" onClick={(e) => { e.stopPropagation(); setIndex((index + 1) % count); }}><ChevronRight size={30} /></button>}
        </div>
      )}
    </>
  );
}
