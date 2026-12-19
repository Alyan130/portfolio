import React, { useEffect, useRef } from 'react';

/**
 * Animated project card covers, in the "Graphite & Platinum" style of the
 * lead-outreach video: two-tone title, one outcome line, and a small looping
 * SVG scene on the right that shows what the project does.
 *
 * Timing: every scene runs on one shared loop (--cv-loop in covers.css). The
 * `at` helpers below pick a keyframe from the bank in covers.css, e.g.
 * pop(30) = "pop in at 30% of the loop". With reduced motion every element
 * simply shows its finished state.
 *
 * Each scene draws in a 520 x 680 viewBox.
 */

type Step = { className: string; style: React.CSSProperties };
const step = (name: string, origin = 'cv-fb', extra: React.CSSProperties = {}): Step => ({
  className: `cv-a ${origin}`,
  style: { animationName: name, ...extra },
});
const fadeIn = (x: number) => step(`cv-in-${x}`);
const dimOut = (x: number) => step(`cv-out-${x}`);
const pop = (x: number) => step(`cv-pop-${x}`);
const draw = (x: number) => step(`cv-draw-${x}`, 'cv-draw');
const grow = (x: number) => step(`cv-grow-${x}`, 'cv-l');
const growUp = (x: number) => step(`cv-growy-${x}`, 'cv-b');
const growDown = (x: number) => step(`cv-growy-${x}`, 'cv-t');
const move = (name: string) => step(name, '');
const snap = (x: number, dx: number, dy: number, r: number) =>
  step(`cv-snap-${x}`, 'cv-fb', { ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`, ['--r' as string]: `${r}deg` });

/** Merges a Step into an element's own className. */
const cx = (s: Step, own = '') => ({ className: `${own} ${s.className}`.trim(), style: s.style });

/* ------------------------------------------------------------------ */
/* shared bits                                                         */
/* ------------------------------------------------------------------ */

const Pill: React.FC<{ x: number; y: number; w: number; label: string; solid?: boolean; size?: number }> = ({
  x, y, w, label, solid, size = 30,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={size * 1.75} rx={12} className={solid ? 'cv-ink' : 'cv-outline'} />
    <text x={x + w / 2} y={y + size * 1.2} fontSize={size} textAnchor="middle" className={solid ? 'cv-dark' : 'cv-muted'}>
      {label}
    </text>
  </g>
);

const Wave: React.FC<{ x: number; y: number; w: number; h: number; n?: number }> = ({ x, y, w, h, n = 21 }) => {
  const gap = w / n;
  const bw = gap * 0.45;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        // a fixed, hand-shaped envelope so the wave reads as speech, not noise
        const env = 0.35 + 0.65 * Math.sin((Math.PI * (i + 0.5)) / n) * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7)));
        const bh = h * env;
        return (
          <rect
            key={i}
            x={x + i * gap + (gap - bw) / 2}
            y={y + (h - bh) / 2}
            width={bw}
            height={bh}
            rx={bw / 2}
            className="cv-ink cv-wave"
            style={{ animationDelay: `${-(i * 0.13) % 1.1}s`, opacity: 0.85 }}
          />
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* scenes                                                              */
/* ------------------------------------------------------------------ */

/** Job feed passes a scanner: matches light up, the rest fade. */
const JobScan: React.FC = () => {
  const jobs = [
    { score: '92%', hit: true, at: 10, w: 210 },
    { score: '31%', hit: false, at: 30, w: 170 },
    { score: '87%', hit: true, at: 50, w: 230 },
    { score: '44%', hit: false, at: 70, w: 150 },
  ];
  return (
    <g>
      {jobs.map((j, i) => {
        const y = 40 + i * 160;
        const card = (
          <>
            <rect x={0} y={y} width={520} height={130} rx={18} className="cv-panel" />
            <rect x={28} y={y + 35} width={60} height={60} rx={14} className="cv-panel2" />
            <rect x={112} y={y + 42} width={j.w} height={16} rx={8} className="cv-bar" />
            <rect x={112} y={y + 72} width={j.w * 0.6} height={12} rx={6} className="cv-bar2" />
            <Pill x={384} y={y + 39} w={110} label={j.score} />
          </>
        );
        return j.hit ? (
          <g key={i}>
            {card}
            <g {...fadeIn(j.at)}>
              <rect x={0} y={y} width={520} height={130} rx={18} className="cv-edge" />
              <Pill x={384} y={y + 39} w={110} label={j.score} solid />
            </g>
          </g>
        ) : (
          <g key={i} {...dimOut(j.at)}>
            {card}
          </g>
        );
      })}
      <g className="cv-a cv-scan" style={{ animationName: 'cv-scan', animationTimingFunction: 'linear' }}>
        <rect x={-24} y={-1} width={568} height={3} rx={1.5} className="cv-ink" />
      </g>
    </g>
  );
};

/** One draft fans out to three platforms. */
const AutoPost: React.FC = () => {
  const platforms = [
    { glyph: 'in', y: 40, at: 14 },
    { glyph: 'X', y: 255, at: 28 },
    { glyph: 'f', y: 470, at: 42 },
  ];
  return (
    <g>
      {platforms.map((p, i) => (
        <path
          key={i}
          d={`M210 340 C 255 340, 250 ${p.y + 85}, 300 ${p.y + 85}`}
          pathLength={1}
          {...cx(draw(p.at - 6), 'cv-line')}
          style={{ ...draw(p.at - 6).style, stroke: 'rgba(242,241,238,0.45)' }}
        />
      ))}
      <rect x={0} y={250} width={210} height={180} rx={18} className="cv-panel2" />
      <rect x={26} y={282} width={120} height={14} rx={7} className="cv-bar" />
      <rect x={26} y={314} width={158} height={10} rx={5} className="cv-bar2" />
      <rect x={26} y={338} width={140} height={10} rx={5} className="cv-bar2" />
      <rect x={26} y={362} width={100} height={10} rx={5} className="cv-bar2" />
      <rect x={26} y={392} width={64} height={14} rx={7} className="cv-ink" opacity={0.85} />
      {platforms.map((p, i) => (
        <g key={i} {...pop(p.at)}>
          <rect x={300} y={p.y} width={220} height={170} rx={18} className="cv-panel" />
          <rect x={324} y={p.y + 24} width={56} height={56} rx={14} className="cv-panel2" />
          <text x={352} y={p.y + 62} fontSize={30} textAnchor="middle" className="cv-ink sans">
            {p.glyph}
          </text>
          <rect x={324} y={p.y + 100} width={160} height={12} rx={6} className="cv-bar" />
          <rect x={324} y={p.y + 126} width={112} height={10} rx={5} className="cv-bar2" />
          <g {...pop(p.at + 30)}>
            <circle cx={486} cy={p.y + 34} r={16} className="cv-ink" />
            <path d={`M478 ${p.y + 34} l6 6 l10 -12`} fill="none" stroke="#0b0c0e" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </g>
  );
};

/** Outbound call: voice wave, then the lead flips to qualified and logs to CRM. */
const VoiceQualify: React.FC = () => (
  <g>
    <rect x={0} y={70} width={520} height={400} rx={22} className="cv-panel" />
    <circle cx={74} cy={146} r={38} className="cv-panel2" />
    <text x={74} y={156} fontSize={28} textAnchor="middle" className="cv-ink sans">JM</text>
    <rect x={130} y={128} width={140} height={16} rx={8} className="cv-bar" />
    <rect x={130} y={156} width={96} height={11} rx={5.5} className="cv-bar2" />
    <g {...dimOut(48)}>
      <Pill x={304} y={122} w={190} label="calling" size={26} />
    </g>
    <g {...pop(50)}>
      <Pill x={304} y={122} w={190} label="qualified" size={26} solid />
    </g>
    <line x1={28} x2={492} y1={222} y2={222} className="cv-line" strokeWidth={1.5} />
    <Wave x={40} y={250} w={440} h={180} />
    <g {...pop(64)}>
      <rect x={0} y={500} width={520} height={110} rx={18} className="cv-panel2" />
      <rect x={28} y={527} width={56} height={56} rx={14} className="cv-ink" />
      <path d="M44 555 l9 9 l15 -18" fill="none" stroke="#0b0c0e" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={108} y={536} width={190} height={15} rx={7.5} className="cv-bar" />
      <rect x={108} y={563} width={130} height={11} rx={5.5} className="cv-bar2" />
      <text x={490} y={566} fontSize={26} textAnchor="end" className="cv-muted">CRM</text>
    </g>
  </g>
);

/** Chat with a candidate ends in a booked interview slot. */
const ChatBook: React.FC = () => (
  <g>
    <g {...pop(6)}>
      <rect x={0} y={30} width={330} height={92} rx={22} className="cv-panel2" />
      <rect x={26} y={58} width={220} height={13} rx={6.5} className="cv-bar" />
      <rect x={26} y={84} width={150} height={11} rx={5.5} className="cv-bar2" />
    </g>
    <g {...pop(18)}>
      <rect x={200} y={140} width={320} height={80} rx={22} className="cv-ink" opacity={0.92} />
      <rect x={226} y={168} width={200} height={13} rx={6.5} className="cv-dbar" />
      <rect x={226} y={192} width={120} height={10} rx={5} className="cv-dbar" />
    </g>
    <g {...pop(30)}>
      <rect x={0} y={238} width={290} height={80} rx={22} className="cv-panel2" />
      <rect x={26} y={266} width={190} height={13} rx={6.5} className="cv-bar" />
      <rect x={26} y={290} width={120} height={10} rx={5} className="cv-bar2" />
    </g>
    <g {...pop(42)}>
      <rect x={0} y={346} width={520} height={300} rx={22} className="cv-panel" />
      <rect x={28} y={376} width={150} height={15} rx={7.5} className="cv-bar" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <rect key={`${r}-${c}`} x={28 + c * 94} y={420 + r * 64} width={80} height={50} rx={10} className="cv-outline" />
        ))
      )}
      <rect x={28 + 2 * 94} y={420 + 64} width={80} height={50} rx={10} {...cx(fadeIn(56), 'cv-ink')} />
    </g>
    <g {...pop(66)}>
      <Pill x={330} y={366} w={164} label="booked" solid />
    </g>
  </g>
);

/** A trial sign-up moves through the pipeline to booked. */
const Pipeline: React.FC = () => (
  <g>
    {[0, 1, 2].map((c) => (
      <g key={c}>
        <rect x={c * 180} y={50} width={160} height={540} rx={18} className="cv-panel" />
        <rect x={c * 180 + 22} y={78} width={[70, 90, 76][c]} height={14} rx={7} className={c === 2 ? 'cv-ink' : 'cv-bar'} />
        <rect x={c * 180 + 16} y={130} width={128} height={70} rx={12} className="cv-panel2" />
        <rect x={c * 180 + 32} y={154} width={70} height={11} rx={5.5} className="cv-bar2" />
        <rect x={c * 180 + 16} y={214} width={128} height={70} rx={12} className="cv-panel2" opacity={c === 1 ? 0 : 1} />
        <rect x={c * 180 + 32} y={238} width={86} height={11} rx={5.5} className="cv-bar2" opacity={c === 1 ? 0 : 1} />
      </g>
    ))}
    <g {...move('cv-move3')}>
      <g {...pop(4)}>
        <rect x={376} y={300} width={128} height={78} rx={12} className="cv-panel2" style={{ stroke: 'rgba(255,255,255,0.45)' }} />
        <rect x={376} y={300} width={128} height={78} rx={12} {...cx(fadeIn(56), 'cv-ink')} />
        <circle cx={404} cy={339} r={13} className="cv-bar" />
        <rect x={426} y={333} width={58} height={12} rx={6} className="cv-bar" />
      </g>
    </g>
    <g {...pop(64)}>
      <Pill x={360} y={612} w={160} label="booked" solid />
    </g>
  </g>
);

/** A messy route is replaced by an optimised one, stop by stop. */
const Route: React.FC = () => {
  const route = 'M90 560 L170 360 L330 430 L410 200 L280 110';
  const stops: [number, number, number][] = [
    [90, 560, 8], [170, 360, 20], [330, 430, 30], [410, 200, 46], [280, 110, 54],
  ];
  return (
    <g>
      <rect x={0} y={30} width={520} height={620} rx={24} className="cv-panel" />
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <line key={`h${i}`} x1={0} x2={520} y1={30 + i * 62} y2={30 + i * 62} stroke="rgba(255,255,255,0.05)" />
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={`v${i}`} x1={i * 65} x2={i * 65} y1={30} y2={650} stroke="rgba(255,255,255,0.05)" />
      ))}
      {/* the old, wasteful route */}
      <path d="M90 560 L410 200 L170 360 L280 110 L330 430" strokeDasharray="6 10" {...cx(dimOut(6), 'cv-line')} />
      <path d={route} pathLength={1} className="cv-a cv-draw cv-inkstroke" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ animationName: 'cv-route', animationTimingFunction: 'linear' }} />
      {stops.map(([x, y, at], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={16} className="cv-panel2" />
          <circle cx={x} cy={y} r={9} {...cx(fadeIn(at), 'cv-ink')} />
        </g>
      ))}
      <g {...pop(62)}>
        <Pill x={290} y={566} w={206} label="optimised" size={28} solid />
      </g>
    </g>
  );
};

/** Scattered spreadsheet rows snap into one clean table, then a chart grows. */
const TableSnap: React.FC = () => {
  const rows: [number, number, number][] = [
    [-60, -40, -8], [80, 30, 6], [-90, 50, 10], [50, -30, -5], [-40, 70, 7], [90, 20, -9],
  ];
  return (
    <g>
      <rect x={0} y={40} width={520} height={600} rx={22} className="cv-panel" />
      <rect x={28} y={72} width={150} height={16} rx={8} className="cv-bar" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={360 + i * 32} y={[60, 44, 52, 34][i]} width={20} height={[34, 50, 42, 60][i]} rx={4} {...cx(growUp(58 + i * 3), 'cv-ink')} />
      ))}
      <line x1={0} x2={520} y1={118} y2={118} className="cv-line" strokeWidth={1.5} />
      {rows.map(([dx, dy, r], i) => {
        const y = 140 + i * 80;
        return (
          <g key={i} {...snap(8 + i * 7, dx, dy, r)}>
            <rect x={20} y={y} width={480} height={62} rx={12} className="cv-panel2" />
            <rect x={42} y={y + 25} width={70} height={12} rx={6} className="cv-bar" />
            <rect x={150} y={y + 25} width={[150, 110, 170, 130, 90, 150][i]} height={12} rx={6} className="cv-bar2" />
            <rect x={400} y={y + 25} width={76} height={12} rx={6} className="cv-bar2" />
          </g>
        );
      })}
    </g>
  );
};

/** Email, SMS and call touches fill in; intent meter tops out. */
const Outreach: React.FC = () => {
  const ch = [
    { label: 'email', y: 30, at: 8 },
    { label: 'sms', y: 190, at: 24 },
    { label: 'call', y: 350, at: 40 },
  ];
  return (
    <g>
      {ch.map((c) => (
        <g key={c.label}>
          <rect x={0} y={c.y} width={520} height={130} rx={18} className="cv-panel" />
          <rect x={26} y={c.y + 35} width={60} height={60} rx={14} className="cv-panel2" />
          <rect x={26} y={c.y + 35} width={60} height={60} rx={14} {...cx(fadeIn(c.at + 12), 'cv-ink')} />
          <path d={`M42 ${c.y + 65} l9 9 l15 -18`} fill="none" stroke="#0b0c0e" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" {...fadeIn(c.at + 12)} />
          <text x={110} y={c.y + 76} fontSize={30} className="cv-ink">{c.label}</text>
          <rect x={250} y={c.y + 59} width={240} height={12} rx={6} className="cv-bar2" />
          <rect x={250} y={c.y + 59} width={240} height={12} rx={6} {...cx(grow(c.at), 'cv-ink')} />
        </g>
      ))}
      <rect x={0} y={520} width={520} height={130} rx={18} className="cv-panel2" />
      <text x={26} y={597} fontSize={28} className="cv-muted">intent</text>
      <rect x={140} y={580} width={190} height={14} rx={7} className="cv-bar2" />
      <rect x={140} y={580} width={190} height={14} rx={7} {...cx(grow(56), 'cv-ink')} />
      <g {...pop(68)}>
        <Pill x={352} y={560} w={144} label="high" solid />
      </g>
    </g>
  );
};

/** Episode content moves from draft to review to published. */
const Publish: React.FC = () => {
  const stages = [
    { label: 'draft', y: 110, at: 6 },
    { label: 'review', y: 340, at: 34 },
    { label: 'live', y: 570, at: 62 },
  ];
  return (
    <g>
      <line x1={60} x2={60} y1={140} y2={540} className="cv-line" strokeWidth={4} />
      <rect x={58} y={140} width={4} height={200} {...cx(growDown(12), 'cv-ink')} />
      <rect x={58} y={340} width={4} height={200} {...cx(growDown(40), 'cv-ink')} />
      {stages.map((s, i) => (
        <g key={s.label}>
          <rect x={120} y={s.y - 75} width={400} height={150} rx={18} className="cv-panel" />
          <rect x={146} y={s.y - 36} width={[160, 190, 140][i]} height={15} rx={7.5} className="cv-bar" />
          <rect x={146} y={s.y - 8} width={[230, 170, 210][i]} height={11} rx={5.5} className="cv-bar2" />
          <text x={146} y={s.y + 46} fontSize={26} className="cv-muted">{s.label}</text>
          <circle cx={60} cy={s.y} r={30} className="cv-panel2" style={{ fill: '#16171a' }} />
          <circle cx={60} cy={s.y} r={30} {...cx(fadeIn(s.at), 'cv-ink')} />
        </g>
      ))}
      <rect x={120} y={495} width={400} height={150} rx={18} {...cx(fadeIn(62), 'cv-edge')} />
      <g {...pop(66)}>
        <Pill x={330} y={590} w={168} label="published" size={26} solid />
      </g>
    </g>
  );
};

/** Knowledge graph grows around the project, with a live pulse at the centre. */
const Graph: React.FC = () => {
  const c: [number, number] = [260, 340];
  const nodes: [number, number, number][] = [
    [80, 130, 22], [420, 100, 26], [490, 360, 20], [390, 590, 26], [110, 570, 22], [30, 340, 18], [250, 60, 16], [450, 230, 14],
  ];
  const links: [number, number][] = [[0, 6], [6, 1], [1, 7], [7, 2], [3, 4], [4, 5], [5, 0]];
  return (
    <g>
      {nodes.map(([x, y], i) => (
        <line key={i} x1={c[0]} y1={c[1]} x2={x} y2={y} pathLength={1} {...cx(draw(4 + i * 5), 'cv-line cv-draw')} />
      ))}
      {links.map(([a, b], i) => (
        <line key={`l${i}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} pathLength={1} strokeDasharray="1" {...cx(draw(46 + i * 4), 'cv-line cv-draw')} style={{ ...draw(46 + i * 4).style, stroke: 'rgba(255,255,255,0.08)' }} />
      ))}
      {nodes.map(([x, y, r], i) => (
        <g key={`n${i}`} {...pop(10 + i * 5)}>
          <circle cx={x} cy={y} r={r} className="cv-panel2" />
          <circle cx={x} cy={y} r={r * 0.38} className="cv-bar" />
        </g>
      ))}
      <circle cx={c[0]} cy={c[1]} r={56} className="cv-ink cv-pulse" opacity={0.4} />
      <circle cx={c[0]} cy={c[1]} r={56} className="cv-ink" />
      <circle cx={c[0]} cy={c[1]} r={18} className="cv-dark" />
    </g>
  );
};

/** Customer call: wave, product in stock, order placed. */
const VoiceOrder: React.FC = () => (
  <g>
    <rect x={0} y={30} width={520} height={270} rx={22} className="cv-panel" />
    <circle cx={60} cy={88} r={10} className="cv-ink" />
    <rect x={84} y={82} width={110} height={12} rx={6} className="cv-bar2" />
    <Wave x={36} y={130} w={448} h={140} n={23} />
    <g {...pop(28)}>
      <rect x={0} y={330} width={520} height={150} rx={18} className="cv-panel" />
      <rect x={26} y={355} width={100} height={100} rx={16} className="cv-panel2" />
      <rect x={52} y={381} width={48} height={48} rx={10} className="cv-bar2" />
      <rect x={150} y={372} width={150} height={15} rx={7.5} className="cv-bar" />
      <rect x={150} y={400} width={104} height={11} rx={5.5} className="cv-bar2" />
      <Pill x={150} y={420} w={150} label="in stock" size={24} />
    </g>
    <g {...pop(52)}>
      <rect x={0} y={510} width={520} height={110} rx={18} className="cv-ink" />
      <circle cx={56} cy={565} r={24} className="cv-dark" />
      <path d="M45 565 l8 8 l14 -16" fill="none" stroke="#f2f1ee" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <text x={100} y={575} fontSize={30} className="cv-dark sans">order placed</text>
    </g>
  </g>
);

/** The urgent ticket jumps the queue and gets a vendor. */
const Dispatch: React.FC = () => {
  const row = (y: number, w: number) => (
    <>
      <rect x={0} y={y} width={520} height={120} rx={18} className="cv-panel" />
      <circle cx={44} cy={y + 60} r={12} className="cv-bar2" />
      <rect x={76} y={y + 42} width={w} height={14} rx={7} className="cv-bar" />
      <rect x={76} y={y + 68} width={w * 0.6} height={11} rx={5.5} className="cv-bar2" />
    </>
  );
  return (
    <g>
      {[1, 2, 3].map((slot) => (
        <g key={slot} {...move('cv-sink')}>
          {row(60 + slot * 150, [180, 150, 200][slot - 1])}
          <Pill x={380} y={60 + slot * 150 + 34} w={116} label="low" size={26} />
        </g>
      ))}
      <g {...move('cv-rise')}>
        <rect x={0} y={60} width={520} height={120} rx={18} className="cv-panel2" />
        <circle cx={44} cy={120} r={12} className="cv-ink" />
        <rect x={76} y={102} width={190} height={14} rx={7} className="cv-bar" />
        <rect x={76} y={128} width={120} height={11} rx={5.5} className="cv-bar2" />
        <g {...dimOut(36)}>
          <Pill x={380} y={94} w={116} label="new" size={26} />
        </g>
        <g {...fadeIn(38)}>
          <rect x={0} y={60} width={520} height={120} rx={18} className="cv-edge" />
          <Pill x={380} y={94} w={116} label="urgent" size={26} solid />
        </g>
      </g>
      <g {...move('cv-rise')}>
        <g {...pop(52)}>
          <circle cx={318} cy={120} r={26} className="cv-ink" />
          <text x={318} y={129} fontSize={22} textAnchor="middle" className="cv-dark sans">JR</text>
        </g>
      </g>
    </g>
  );
};

/** Agent org chart: CRO on top, three agents report in, weekly report out. */
const OrgChart: React.FC = () => {
  const agents: [number, string][] = [[0, 'COMMS'], [180, 'ANALYTICS'], [360, 'REVOPS']];
  return (
    <g>
      <g {...pop(4)}>
        <rect x={130} y={30} width={260} height={110} rx={20} className="cv-ink" />
        <circle cx={182} cy={85} r={22} className="cv-dark" />
        <text x={296} y={96} fontSize={30} textAnchor="middle" className="cv-dark sans">CRO</text>
      </g>
      <line x1={260} y1={140} x2={260} y2={190} pathLength={1} {...cx(draw(12), 'cv-line cv-draw')} />
      <line x1={80} y1={190} x2={440} y2={190} pathLength={1} {...cx(draw(16), 'cv-line cv-draw')} />
      {agents.map(([x, label], i) => (
        <g key={label}>
          <line x1={x + 80} y1={190} x2={x + 80} y2={230} pathLength={1} {...cx(draw(20 + i * 2), 'cv-line cv-draw')} />
          <g {...pop(24 + i * 6)}>
            <rect x={x} y={230} width={160} height={150} rx={18} className="cv-panel" />
            <circle cx={x + 80} cy={280} r={20} className="cv-panel2" />
            <circle cx={x + 80} cy={280} r={8} className="cv-bar" />
            <text x={x + 80} y={340} fontSize={20} textAnchor="middle" className="cv-muted sans">{label}</text>
          </g>
        </g>
      ))}
      <g {...pop(52)}>
        <rect x={0} y={420} width={520} height={230} rx={20} className="cv-panel" />
        <rect x={32} y={452} width={170} height={16} rx={8} className="cv-bar" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={32} y={496 + i * 36} width={[400, 330, 370][i]} height={12} rx={6} {...cx(grow(58 + i * 4), 'cv-bar2')} />
        ))}
        <g {...pop(72)}>
          <Pill x={330} y={444} w={160} label="weekly" size={24} solid />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

type Cover = { dim: string; ink: string; sub: string; Scene: React.FC };

const COVERS: Record<string, Cover> = {
  'revops-agent-organization': { dim: 'RevOps Agent', ink: 'Organization', sub: 'Four sites, one business brain', Scene: OrgChart },
  'linkedin-job-scraping-system': { dim: 'Job Scraping', ink: 'System', sub: 'Only the jobs worth applying to', Scene: JobScan },
  'ai-social-media-auto-posting': { dim: 'Auto', ink: 'Posting', sub: 'One idea, posted everywhere', Scene: AutoPost },
  'outbound-lead-qualifier-voice-agent': { dim: 'Lead Qualifier', ink: 'Agent', sub: 'Every lead called in seconds', Scene: VoiceQualify },
  'hr-recruitment-chat-agent': { dim: 'Recruitment', ink: 'Agent', sub: 'Candidates booked, not lost', Scene: ChatBook },
  'gym-member-acquisition-automation': { dim: 'Member', ink: 'Acquisition', sub: 'Every trial lead invited instantly', Scene: Pipeline },
  'logistics-route-optimization-system': { dim: 'Logistics', ink: 'Operations', sub: 'Shorter routes, fewer delays', Scene: Route },
  'medicare-cpt-data-pipeline': { dim: 'Medicare Data', ink: 'Pipeline', sub: 'Scattered sheets, one dashboard', Scene: TableSnap },
  'multichannel-lead-outreach-system': { dim: 'Lead', ink: 'Outreach', sub: 'Follow-ups that never slip', Scene: Outreach },
  'multi-tenant-podcast-content-platform': { dim: 'Podcast', ink: 'Content', sub: 'Prompt to published, in one place', Scene: Publish },
  'hive-mind-project-memory-agent': { dim: 'Hive', ink: 'Mind', sub: "Your team's memory, always on", Scene: Graph },
  'ecommerce-voice-assistant': { dim: 'Voice', ink: 'Assistant', sub: 'Calls that end in orders', Scene: VoiceOrder },
  'ai-maintenance-dispatcher': { dim: 'Maintenance', ink: 'Dispatcher', sub: 'Urgent issues never wait', Scene: Dispatch },
};

/* ------------------------------------------------------------------ */
/* component                                                           */
/* ------------------------------------------------------------------ */

/**
 * Renders the cover for a project. Animations pause while the cover is off
 * screen. Falls back to the plain title if a slug has no cover yet.
 */
export const ProjectCover: React.FC<{ slug: string; title: string; headingLevel?: 'h2' | 'h3' }> = ({
  slug,
  title,
  headingLevel = 'h3',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const cover = COVERS[slug] ?? { dim: '', ink: title, sub: '', Scene: () => null };
  const Heading = headingLevel;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      const visible = entry.isIntersecting;
      if (visible) el.removeAttribute('data-paused');
      else el.setAttribute('data-paused', '');
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { Scene } = cover;

  return (
    <div ref={ref} className="cv">
      <div className="cv-bg" aria-hidden="true">
        <div className="cv-pool a" />
        <div className="cv-pool b" />
        <div className="cv-lines" />
      </div>
      <div className="cv-copy">
        <Heading className="cv-title">
          {cover.dim && <span className="dim">{cover.dim}</span>}
          <span className="mark">{cover.ink}</span>
          {/* full name for screen readers and crawlers when the cover uses a short one */}
          {`${cover.dim} ${cover.ink}`.trim() !== title && <span className="sr-only"> — {title}</span>}
        </Heading>
        {cover.sub && <p className="cv-sub">{cover.sub}</p>}
      </div>
      <svg className="cv-vis" viewBox="0 0 520 680" aria-hidden="true" focusable="false">
        <g className="cv-loopfade">
          <Scene />
        </g>
      </svg>
    </div>
  );
};

export default ProjectCover;
