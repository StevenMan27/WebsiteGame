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

const GLOBE_MASK_OPAQUE = 'radial-gradient(circle closest-side at 50% 50%, #000 84%, transparent 100%)';
const GLOBE_MASK_SCREEN = 'radial-gradient(circle closest-side at 50% 50%, #000 68%, transparent 99%)';
const WIDE_MASK = 'radial-gradient(ellipse 49% 46% at 50% 50%, #000 72%, transparent 100%)';

export function SpaceObjectVisual({
  object,
  reducedMotion = false,
  className = 'w-full h-full',
}: SpaceObjectVisualProps) {
  const [failed, setFailed] = useState(false);
  const spec = SPACE_PHOTO_MAP[object.key];

  if (!spec || failed) {
    return (
      <div aria-hidden="true" className={`${className} ${reducedMotion ? '' : 'space-anim-float'}`}>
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
  const isOpaque = spec.blend === 'opaque';

  // Museum exhibition plate for real NASA/ESA photography with horizon or deep-field framing.
  if (spec.mode === 'plate' || spec.mode === 'portal') {
    return (
      <div aria-hidden="true" className={`relative flex items-center justify-center ${className} ${animClass}`}>
        <div
          className="relative w-full h-[76%] overflow-hidden rounded-2xl border border-white/15 bg-[#05070E]"
          style={{
            boxShadow: `0 18px 46px rgba(0, 0, 0, 0.72), 0 0 18px ${glow}26`,
          }}
        >
          <img
            src={spec.src}
            alt=""
            width={512}
            height={512}
            loading="lazy"
            draggable={false}
            decoding="async"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none rounded-2xl"
            style={{
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -24px 36px rgba(5, 7, 14, 0.35)',
            }}
          />
        </div>
      </div>
    );
  }

  // Wide spacecraft/ringed subjects (Voyager 1, Saturn) with opaque backing plate.
  if (spec.mode === 'wide') {
    return (
      <div aria-hidden="true" className={`relative flex items-center justify-center ${className} ${animClass}`}>
        <div
          aria-hidden="true"
          className="absolute inset-[16%] rounded-full pointer-events-none opacity-25 blur-2xl"
          style={{ background: `radial-gradient(circle, ${glow}, transparent 72%)` }}
        />
        <div
          className="relative flex w-full h-full items-center justify-center overflow-hidden rounded-2xl bg-[#05070E]"
          style={
            isOpaque
              ? {
                  maskImage: WIDE_MASK,
                  WebkitMaskImage: WIDE_MASK,
                  filter: `drop-shadow(0 0 14px ${glow}30)`,
                }
              : undefined
          }
        >
          <img
            src={spec.src}
            alt=""
            width={512}
            height={512}
            loading="lazy"
            draggable={false}
            decoding="async"
            onError={() => setFailed(true)}
            className={`relative w-full h-full object-contain select-none pointer-events-none ${
              isOpaque ? '' : 'mix-blend-screen'
            }`}
          />
        </div>
      </div>
    );
  }

  // Spherical globes: opaque backing disc prevents canvas stars from shining through solid planets/moons.
  const imgStyle: CSSProperties = {
    maskImage: isOpaque ? GLOBE_MASK_OPAQUE : GLOBE_MASK_SCREEN,
    WebkitMaskImage: isOpaque ? GLOBE_MASK_OPAQUE : GLOBE_MASK_SCREEN,
    filter: spec.filter,
  };

  return (
    <div aria-hidden="true" className={`relative flex items-center justify-center ${className}`}>
      <div
        aria-hidden="true"
        className={`absolute inset-[-3%] rounded-full pointer-events-none blur-2xl ${
          spec.mode === 'tinted-sun' ? 'opacity-50' : isOpaque ? 'opacity-28' : 'opacity-38'
        } ${reducedMotion ? '' : 'space-anim-pulse'}`}
        style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 68%)` }}
      />
      {isOpaque && (
        <div
          aria-hidden="true"
          className="absolute w-[88%] h-[88%] rounded-full bg-[#05070E] pointer-events-none"
          style={{ boxShadow: `0 0 18px ${glow}28` }}
        />
      )}
      <img
        src={spec.src}
        alt=""
        width={512}
        height={512}
        loading="lazy"
        draggable={false}
        decoding="async"
        onError={() => setFailed(true)}
        className={`relative w-[94%] h-[94%] rounded-full object-cover select-none pointer-events-none ${
          isOpaque ? '' : 'mix-blend-screen'
        } ${animClass}`}
        style={imgStyle}
      />
    </div>
  );
}
