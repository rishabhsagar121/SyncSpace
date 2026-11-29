import { useState } from 'react';
import { Clapperboard, Disc, Film, Headphones, Music, Tv } from 'lucide-react';

const TILE_COUNT = 40;
const IMAGE_COUNT = 20; // your images: apps/web/public/collage/1.jpg ... 20.jpg
const ICONS = [Clapperboard, Music, Film, Headphones, Disc, Tv];
const TINTS = ['#2a0709', '#1a1a1a', '#3a0508', '#141414', '#220608', '#101010'];
const missing = new Set(); // images that do not exist: later tiles do not ask for them again

function Tile({ index }) {
  const n = (index % IMAGE_COUNT) + 1;
  const [failed, setFailed] = useState(missing.has(n));

  if (!failed) {
    return (
      <img
        src={`/collage/${n}.jpg`}
        alt=""
        draggable={false}
        decoding="async"
        className="h-full w-full object-cover"
        onError={() => {
          missing.add(n);
          setFailed(true);
        }}
      />
    );
  }

  const Icon = ICONS[index % ICONS.length];
  const tint = TINTS[(index * 7) % TINTS.length];
  return (
    <div
      className="grid h-full w-full place-items-center"
      style={{ background: `linear-gradient(160deg, ${tint}, #0b0b0b)` }}
    >
      <Icon className="h-10 w-10 text-white/10" />
    </div>
  );
}

// A tilted wall of posters behind the page, with a dark overlay so the form stays readable
export default function CinematicBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-stage">
      <div className="absolute left-1/2 top-1/2 grid w-[150%] -translate-x-1/2 -translate-y-1/2 -rotate-6 grid-cols-6 gap-3 sm:grid-cols-8">
        {Array.from({ length: TILE_COUNT }, (_, i) => (
          <div key={i} className="aspect-[2/3] overflow-hidden rounded-lg">
            <Tile index={i} />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-black/70" />
      <div className="absolute inset-0 bg-ember/5" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,8,8,0.4)_0%,rgba(8,8,8,0.92)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-stage via-transparent to-stage/60" />
    </div>
  );
}