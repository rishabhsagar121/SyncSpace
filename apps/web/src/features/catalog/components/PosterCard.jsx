// apps/web/src/features/catalog/components/PosterCard.jsx
import { Link } from 'react-router-dom';
import { Play, Star } from 'lucide-react';

export default function PosterCard({ item, className = '' }) {
  if (item.mediaType === 'person') {
    return (
      <div
        className={`flex aspect-[2/3] flex-col items-center justify-center gap-2 rounded-lg border border-border bg-stage-overlay p-3 text-center ${className}`}
      >
        {item.profileUrl ? (
          <img src={item.profileUrl} alt="" loading="lazy" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <div className="grid h-20 w-20 place-items-center rounded-full bg-stage-raised text-2xl font-bold text-paper">
            {(item.name || '?')[0]}
          </div>
        )}
        <p className="line-clamp-2 text-sm font-semibold text-paper">{item.name}</p>
        {item.knownFor?.length > 0 && (
          <p className="line-clamp-2 text-xs text-paper-muted">{item.knownFor.join(', ')}</p>
        )}
      </div>
    );
  }

  return (
    <Link
      to={`/app/movies/${item.mediaType}/${item.id}`}
      title={item.title}
      className={`group relative block aspect-[2/3] overflow-hidden rounded-lg border border-border bg-stage-overlay transition-transform duration-200 hover:scale-[1.04] hover:border-ember ${className}`}
    >
      {item.posterUrl ? (
        <img src={item.posterUrl} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center p-3 text-center text-sm text-paper-muted">
          {item.title}
        </div>
      )}

      <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-ember text-white">
          <Play className="h-5 w-5 fill-current" />
        </span>
      </span>

      {item.mediaType === 'tv' && (
        <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
          Show
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2 pt-8">
        <p className="truncate text-xs font-semibold text-white">{item.title}</p>
        <p className="flex items-center gap-1 text-[11px] text-paper-muted">
          {item.rating > 0 && (
            <>
              <Star className="h-3 w-3 fill-ember text-ember" /> {item.rating}
            </>
          )}
          {item.year ? `${item.rating > 0 ? ' · ' : ''}${item.year}` : ''}
        </p>
      </div>
    </Link>
  );
}