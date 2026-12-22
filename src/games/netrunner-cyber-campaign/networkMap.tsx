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
  return session.downloaded ? '#10B981' : session.bypassed ? '#38BDF8' : '#334155';
}

export function NetworkMap({ mission, session, reducedMotion, onSelectNode }: NetworkMapProps) {
  const highTrace = session.trace >= 75;

  return (
    <div className="rounded-[12px] border-2 border-[var(--border-strong)] bg-[#020617] p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
        <span className="text-[#67E8F9] truncate">{mission.code} · {mission.name}</span>
        <span className={highTrace ? 'text-[#FCA5A5]' : 'text-[#86EFAC]'}>{mission.sector}</span>
      </div>

      <svg
        viewBox="0 0 530 275"
        role="img"
        aria-label={`Peta jaringan ${mission.name}`}
        className="w-full h-auto rounded-[8px] border border-[#1E293B] bg-[#0B1120]"
      >
        <defs>
          <linearGradient id="nrEdge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={highTrace ? '#EF4444' : '#10B981'} />
            <stop offset="100%" stopColor={highTrace ? '#F97316' : '#06B6D4'} />
          </linearGradient>
        </defs>

        <g stroke="#1E293B" strokeWidth="1" opacity="0.7">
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
              <path
                id={pathId}
                d={`M${a.x} ${a.y} L${b.x} ${b.y}`}
                fill="none"
                stroke={active ? 'url(#nrEdge)' : '#334155'}
                strokeWidth={active ? 3 : 2}
                strokeDasharray={active ? undefined : '6 6'}
              />
              {active && !reducedMotion && (
                <circle r="4" fill={highTrace ? '#FCA5A5' : '#67E8F9'}>
                  <animateMotion dur={`${1.8 + idx * 0.35}s`} repeatCount="indefinite" path={`M${a.x} ${a.y} L${b.x} ${b.y}`} />
                </circle>
              )}
            </g>
          );
        })}

        {mission.nodes.map((node) => {
          const fill = nodeStatusColor(node, session);
          const selected = session.activeNodeId === node.id;
          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => onSelectNode(node)}
              className="cursor-pointer"
            >
              {selected && (
                <circle r="31" fill="none" stroke="#E0F2FE" strokeWidth="2.5" strokeDasharray="6 4" />
              )}
              <circle r="24" fill={fill} stroke="#0F172A" strokeWidth="3" />
              <text
                y="4"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="700"
                fill="#020617"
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
