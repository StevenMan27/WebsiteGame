import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { MissionSession } from './commands';
import type { MissionDef, NetworkNode } from './missions';

interface NetworkMapProps {
  mission: MissionDef;
  session: MissionSession;
  reducedMotion: boolean;
  onSelectNode: (node: NetworkNode) => void;
}

const EDGES: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 3],
];

function nodeStatusColor(node: NetworkNode, session: MissionSession): string {
  if (node.role === 'entry') return '#10B981';
  if (node.role === 'proxy') return session.scanned ? '#06B6D4' : '#475569';
  if (node.role === 'firewall') {
    if (session.bypassed) return '#10B981';
    if (session.cracked) return '#FACC15';
    if (session.probed) return '#F97316';
    return '#475569';
  }
  return session.downloaded ? '#10B981' : session.bypassed ? '#38BDF8' : '#475569';
}

function nodeLabelColor(node: NetworkNode, session: MissionSession): string {
  if (node.role === 'firewall' && (session.bypassed || session.cracked || session.probed)) return '#020617';
  if (node.role === 'entry') return '#020617';
  if (node.role === 'proxy' && session.scanned) return '#020617';
  if (node.role === 'vault' && (session.downloaded || session.bypassed)) return '#020617';
  return '#F8FAFC';
}

export function NetworkMap({ mission, session, reducedMotion, onSelectNode }: NetworkMapProps) {
  const highTrace = session.trace >= 75;
  const svgRef = useRef<SVGSVGElement>(null);
  const hasAnimation = !reducedMotion;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !hasAnimation) return;
    const syncAnimation = (): void => {
      if (document.hidden) svg.pauseAnimations();
      else svg.unpauseAnimations();
    };
    syncAnimation();
    document.addEventListener('visibilitychange', syncAnimation);
    return () => {
      document.removeEventListener('visibilitychange', syncAnimation);
      svg.unpauseAnimations();
    };
  }, [hasAnimation]);

  const handleNodeKeyDown = (event: KeyboardEvent<SVGGElement>, node: NetworkNode): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(node);
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-b from-[#060D1F] to-[#020617] p-3.5 shadow-[var(--shadow-md)] flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
        <span className="text-[#67E8F9] truncate">{mission.code} · {mission.name}</span>
        <span className={highTrace ? 'text-[#FCA5A5]' : 'text-[#86EFAC]'}>{mission.sector}</span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 530 275"
        role="group"
        aria-label={`Peta jaringan ${mission.name}`}
        className="w-full h-auto rounded-xl border border-slate-800/80 bg-[#080F1E]"
      >
        <defs>
          <linearGradient id="nrEdge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={highTrace ? '#EF4444' : '#10B981'} />
            <stop offset="100%" stopColor={highTrace ? '#F97316' : '#06B6D4'} />
          </linearGradient>
          <filter id="nrGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g stroke="rgba(56,189,248,0.1)" strokeWidth="1">
          <path d="M0 55 H530 M0 110 H530 M0 165 H530 M0 220 H530" />
          <path d="M88 0 V275 M176 0 V275 M264 0 V275 M352 0 V275 M440 0 V275" />
        </g>

        {EDGES.map(([ai, bi], idx) => {
          const a = mission.nodes[ai];
          const b = mission.nodes[bi];
          if (!a || !b) return null;
          const active = session.scanned || idx === 0;
          const pathId = `nr-edge-${idx}`;
          return (
            <g key={pathId}>
              {active && (
                <path
                  d={`M${a.x} ${a.y} L${b.x} ${b.y}`}
                  fill="none"
                  stroke="url(#nrEdge)"
                  strokeWidth={6}
                  opacity={0.22}
                  filter="url(#nrGlow)"
                />
              )}
              <path
                id={pathId}
                d={`M${a.x} ${a.y} L${b.x} ${b.y}`}
                fill="none"
                stroke={active ? 'url(#nrEdge)' : '#475569'}
                strokeWidth={active ? 2.5 : 1.5}
                strokeDasharray={active ? undefined : '5 6'}
              />
              {active && !reducedMotion && (
                <circle r="4" fill={highTrace ? '#FCA5A5' : '#A5F3FC'} filter="url(#nrGlow)">
                  <animateMotion dur={`${1.8 + idx * 0.35}s`} repeatCount="indefinite" path={`M${a.x} ${a.y} L${b.x} ${b.y}`} />
                </circle>
              )}
            </g>
          );
        })}

        {mission.nodes.map((node) => {
          const fill = nodeStatusColor(node, session);
          const labelFill = nodeLabelColor(node, session);
          const selected = session.activeNodeId === node.id;
          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              role="button"
              tabIndex={0}
              aria-label={`Node ${node.label} (${node.role})`}
              aria-pressed={selected}
              onClick={() => onSelectNode(node)}
              onKeyDown={(event) => handleNodeKeyDown(event, node)}
              className="cursor-pointer touch-manipulation"
            >
              <circle r="44" fill="transparent" pointerEvents="all" />
              <circle r="30" fill={fill} opacity={selected ? 0.28 : 0.14} filter="url(#nrGlow)" />
              {selected && (
                <circle r="31" fill="none" stroke="#E0F2FE" strokeWidth="2" strokeDasharray="6 4" />
              )}
              <circle r="23" fill={fill} stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" />
              <text
                y="4"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="700"
                fill={labelFill}
              >
                {node.label}
              </text>
              <text
                y="41"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="10"
                fontWeight="700"
                fill="#CBD5E1"
              >
                {node.role.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#94A3B8]">
        <span>Puzzle: <strong className="text-[#E2E8F0]">{mission.puzzleType.toUpperCase()}</strong></span>
        <span>Tier: <strong className="text-[#38BDF8]">{mission.difficulty}/6</strong></span>
        <span>Reward: <strong className="text-[#34D399]">{mission.reward} cr</strong></span>
      </div>
    </div>
  );
}
