import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { SpaceObject } from './data';
import { SPACE_PHOTO_MAP } from './photoMap';
import { SpaceObjectSvg } from './SpaceSvgCosmic';

interface SpaceObjectVisualProps {
  object: SpaceObject;
  reducedMotion?: boolean;
  className?: string;
}

const GLOBE_MASK = 'radial-gradient(circle closest-side at 50% 50%, #000 68%, transparent 99%)';
const PORTAL_MASK = 'radial-gradient(circle closest-side at 50% 50%, #000 60%, rgba(0,0,0,0.85) 78%, transparent 100%)';
const WIDE_MASK = 'radial-gradient(ellipse 49% 46% at 50% 50%, #000 65%, transparent 100%)';

export function SpaceObjectVisual({
  object,
  reducedMotion = false,
  className = 'w-full h-full',
}: SpaceObjectVisualProps) {
  const [failed, setFailed] = useState(false);
  const spec = SPACE_PHOTO_MAP[object.key];

  if (!spec || failed) {
    return (
      <div className={`${className} ${reducedMotion ? '' : 'space-anim-float'}`}>
        <SpaceObjectSvg object={object} className="w-full h-full" />
      </div>
    );
  }

  const animClass = reducedMotion
    ? ''
    : spec.slowSpin
      ? 'space-anim-spin'
      : spec.floatAnim
        ? 'space-anim-float'
        : 'space-anim-pulse';

  const glow = spec.glowColor ?? object.color;

  if (spec.mode === 'wide') {
    return (
      <div className={`relative flex items-center justify-center ${className} ${animClass}`}>
        <div
          aria-hidden="true"
          className="absolute inset-[12%] rounded-full pointer-events-none opacity-30 blur-2xl"
          style={{ background: `radial-gradient(circle, ${glow}, transparent 70%)` }}
        />
        <img
          src={spec.src}
          alt={object.name}
          draggable={false}
          onError={() => setFailed(true)}
          className="relative w-full h-full object-contain mix-blend-screen select-none pointer-events-none"
          style={{
            maskImage: WIDE_MASK,
            WebkitMaskImage: WIDE_MASK,
          }}
        />
      </div>
    );
  }

  if (spec.mode === 'portal') {
    return (
      <div className={`relative flex items-center justify-center ${className} ${animClass}`}>
        <div
          aria-hidden="true"
          className="absolute inset-[4%] rounded-full pointer-events-none opacity-45 blur-xl"
          style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 72%)` }}
        />
        <img
          src={spec.src}
          alt={object.name}
          draggable={false}
          onError={() => setFailed(true)}
          className="relative w-[92%] h-[92%] rounded-full object-cover select-none pointer-events-none"
          style={{
            maskImage: PORTAL_MASK,
            WebkitMaskImage: PORTAL_MASK,
            boxShadow: `0 0 42px ${glow}55`,
          }}
        />
      </div>
    );
  }

  const imgStyle: CSSProperties = {
    maskImage: GLOBE_MASK,
    WebkitMaskImage: GLOBE_MASK,
    filter: spec.filter,
  };

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        aria-hidden="true"
        className={`absolute inset-[-4%] rounded-full pointer-events-none blur-2xl ${
          spec.mode === 'tinted-sun' ? 'opacity-55' : 'opacity-35'
        } ${reducedMotion ? '' : 'space-anim-pulse'}`}
        style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 68%)` }}
      />
      <img
        src={spec.src}
        alt={object.name}
        draggable={false}
        onError={() => setFailed(true)}
        className={`relative w-[94%] h-[94%] rounded-full object-cover mix-blend-screen select-none pointer-events-none ${animClass}`}
        style={imgStyle}
      />
    </div>
  );
}
