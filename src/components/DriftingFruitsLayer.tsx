import { FLAVORS, FlavorId } from '../data/flavors';

interface DriftingFruitsLayerProps {
  flavorId: FlavorId;
  accentColor: string;
  accentSoft: string;
}

const DRIFT_SLOTS = [
  { top: '10%', left: '6%', size: 'w-20 h-20 md:w-28 md:h-28', anim: 'drift-a', opacity: 0.34, delay: '0s' },
  { top: '24%', right: '7%', size: 'w-16 h-16 md:w-24 md:h-24', anim: 'drift-b', opacity: 0.28, delay: '-2s' },
  { top: '58%', left: '4%', size: 'w-24 h-24 md:w-32 md:h-32', anim: 'drift-c', opacity: 0.24, delay: '-4s' },
  { top: '68%', right: '5%', size: 'w-20 h-20 md:w-28 md:h-28', anim: 'drift-a', opacity: 0.28, delay: '-6s' },
  { top: '42%', left: '15%', size: 'w-12 h-12 md:w-16 md:h-16', anim: 'drift-b', opacity: 0.2, delay: '-3s' },
  { top: '80%', left: '20%', size: 'w-16 h-16 md:w-22 md:h-22', anim: 'drift-c', opacity: 0.22, delay: '-5s' },
  { top: '14%', right: '25%', size: 'w-12 h-12 md:w-16 md:h-16', anim: 'drift-a', opacity: 0.18, delay: '-1s' },
  { top: '46%', right: '16%', size: 'w-14 h-14 md:w-20 md:h-20', anim: 'drift-b', opacity: 0.22, delay: '-7s' },
];

export function DriftingFruitsLayer({
  flavorId,
}: DriftingFruitsLayerProps) {
  const flavor = FLAVORS.find((f) => f.id === flavorId) || FLAVORS[0];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {DRIFT_SLOTS.map((slot, idx) => (
        <div
          key={`${flavorId}-${idx}`}
          className={`absolute ${slot.size} ${slot.anim} transition-opacity duration-700`}
          style={{
            top: slot.top,
            left: slot.left,
            right: slot.right,
            opacity: slot.opacity,
            animationDelay: slot.delay,
            maskImage: 'radial-gradient(circle, black 44%, transparent 74%)',
            WebkitMaskImage: 'radial-gradient(circle, black 44%, transparent 74%)',
          }}
        >
          <img
            src={flavor.thumbUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full scale-110 object-cover"
          />
        </div>
      ))}
    </div>
  );
}
