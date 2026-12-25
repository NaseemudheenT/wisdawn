import type { ReactNode } from "react";
import { City, Palm } from "./world-places";

/**
 * More countries, drawn the same way as the other places: three layers (far, mid, near), ground at y=300,
 * 1440 wide, windows glowing at dusk through `w-win`. Original drawings of public landmarks.
 *
 * Rio de Janeiro (Brazil), Beijing (China), Seoul (South Korea), Moscow (Russia), Istanbul (Türkiye),
 * Bali and Jakarta (Indonesia), Kilimanjaro and Nairobi (East Africa) and Amsterdam (the Netherlands).
 */
type P = { id: string };

/** A dome on a drum, as a half ellipse (mosques, cathedrals). */
const Dome = ({ cx, y, r, h = 0.82 }: { cx: number; y: number; r: number; h?: number }) => <path d={`M${cx - r} ${y} A ${r} ${r * h} 0 0 1 ${cx + r} ${y} Z`} />;

/** An onion dome on its drum, with a small cross-less finial (Moscow). */
const Onion = ({ cx, top, w = 14 }: { cx: number; top: number; w?: number }) => (
  <>
    <path d={`M${cx - w} ${top} C${cx - w - 3} ${top - w} ${cx - w / 3} ${top - w * 1.45} ${cx} ${top - w * 2.2} C${cx + w / 3} ${top - w * 1.45} ${cx + w + 3} ${top - w} ${cx + w} ${top} Z`} />
    <rect x={cx - 1} y={top - w * 2.2 - 10} width="2" height="10" />
  </>
);

/** A minaret: a slender shaft, a balcony and a pointed cap. */
const Minaret = ({ x, top }: { x: number; top: number }) => (
  <>
    <rect x={x - 3} y={top} width="6" height={300 - top} />
    <rect x={x - 5} y={top + 26} width="10" height="3" />
    <path d={`M${x - 3} ${top} L${x} ${top - 16} L${x + 3} ${top} Z`} />
  </>
);

/** A roof with upturned eaves (Beijing, Seoul). */
const Eaves = ({ x1, x2, y, lift = 10, depth = 7 }: { x1: number; x2: number; y: number; lift?: number; depth?: number }) => {
  const mid = (x1 + x2) / 2;
  return <path d={`M${x1 - 10} ${y - lift} Q${x1 + 6} ${y} ${mid} ${y - depth * 2.2} Q${x2 - 6} ${y} ${x2 + 10} ${y - lift} L${x2 + 2} ${y + 2} H${x1 - 2} Z`} />;
};

/** An acacia: a thin trunk and a wide, flat crown (the savanna). */
const Acacia = ({ x, h, w }: { x: number; h: number; w: number }) => (
  <g>
    <path d={`M${x - 2} 300 L${x - 1} ${300 - h * 0.55} L${x - 18} ${300 - h + 6} L${x - 14} ${300 - h + 4} L${x + 1} ${300 - h * 0.62} L${x + 16} ${300 - h + 4} L${x + 20} ${300 - h + 6} L${x + 3} ${300 - h * 0.55} L${x + 3} 300 Z`} />
    <ellipse cx={x} cy={300 - h} rx={w} ry="9" />
    <ellipse cx={x - w * 0.35} cy={300 - h - 5} rx={w * 0.5} ry="6" />
  </g>
);

/** A giraffe, walking. */
const Giraffe = ({ x, s = 1 }: { x: number; s?: number }) => (
  <g transform={`translate(${x} 300) scale(${s})`}>
    <path d="M-16 -36 C-16 -44 -10 -48 0 -48 L10 -48 L22 -90 L28 -96 L34 -94 L32 -90 L26 -88 L16 -46 C18 -42 18 -38 16 -34 Z" />
    <rect x="-15" y="-36" width="3" height="36" />
    <rect x="-8" y="-36" width="3" height="36" />
    <rect x="8" y="-36" width="3" height="36" />
    <rect x="13" y="-36" width="3" height="36" />
    <rect x="25" y="-100" width="2" height="6" />
    <rect x="29" y="-100" width="2" height="6" />
  </g>
);

/** A windmill with four sails (Amsterdam). */
const Windmill = ({ x, h, turn = 18 }: { x: number; h: number; turn?: number }) => (
  <g>
    <path d={`M${x - 14} 300 L${x - 9} ${300 - h} H${x + 9} L${x + 14} 300 Z`} />
    <path d={`M${x - 12} ${300 - h} Q${x} ${300 - h - 16} ${x + 12} ${300 - h} Z`} />
    <g transform={`rotate(${turn} ${x} ${300 - h - 2})`}>
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a} ${x} ${300 - h - 2})`}>
          <rect x={x - 1.5} y={300 - h - 2 - h * 0.78} width="3" height={h * 0.78} />
          <rect x={x + 1.5} y={300 - h - 2 - h * 0.74} width="8" height={h * 0.55} opacity="0.85" />
        </g>
      ))}
    </g>
  </g>
);

/* ---------------------------------------------------------------------------------------------- */

/** Rio de Janeiro: Sugarloaf Mountain and its cable car, Corcovado with the Christ statue, Copacabana's palms. */
export function Rio({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        {/* Corcovado, with the statue of Christ the Redeemer on its peak */}
        <path d="M60 300 C170 250 250 150 330 112 C350 104 370 108 384 122 C430 176 480 250 600 300 Z" />
        <rect x="353" y="80" width="6" height="30" />
        <rect x="338" y="86" width="36" height="4" rx="2" />
        <circle cx="356" cy="76" r="3.4" />
        {/* Morro da Urca and Sugarloaf */}
        <path d="M930 300 C950 252 990 222 1034 222 C1066 226 1090 258 1104 300 Z" />
        <path d="M1070 300 C1072 196 1104 124 1158 118 C1212 124 1240 196 1252 300 Z" />
        <path d="M1032 226 L1150 122 L1152 125 L1034 229 Z" />
        <rect x="1088" y="172" width="12" height="8" rx="2" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* Copacabana's tall seafront blocks */}
        <City seed={611} from={-1500} to={2940} min={34} max={96} />
      </g>
      <g fill={`url(#${id}near)`}>
        <rect x="-1500" y="292" width="4440" height="8" />
        <g style={{ color: "var(--w-near)" }}>
          {[140, 300, 520, 700, 880, 1320].map((x, i) => (
            <Palm key={x} x={x} h={64 + (i % 3) * 14} lean={i % 2 ? -8 : 7} />
          ))}
        </g>
      </g>
      <g className="w-win">
        <rect className="w-win-t" x="1090" y="174" width="8" height="4" />
      </g>
    </>
  );
}

/** Beijing: the Great Wall on the hills, the Temple of Heaven and a painted gateway. */
export function Beijing({ id }: P) {
  const ridge: [number, number][] = [[-200, 300], [60, 220], [180, 246], [340, 196], [520, 238], [700, 206], [860, 252], [1000, 228], [1160, 270], [1300, 300]];
  const wall = `M${ridge.map(([x, y]) => `${x} ${y - 6}`).join(" L")} L${[...ridge].reverse().map(([x, y]) => `${x} ${y + 2}`).join(" L")} Z`;
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.8">
        <path d={`M${ridge.map(([x, y]) => `${x} ${y}`).join(" L")} L1300 300 Z`} />
        <path d={wall} />
        {ridge.slice(1, -1).map(([x, y]) => (
          <g key={x}>
            <rect x={x - 9} y={y - 20} width="18" height="16" />
            {[0, 6, 12].map((d) => (
              <rect key={d} x={x - 9 + d} y={y - 24} width="4" height="4" />
            ))}
          </g>
        ))}
        <City seed={621} from={1100} to={2940} min={40} max={110} />
      </g>
      <g fill={`url(#${id}mid)`}>
        <City seed={623} from={-1500} to={600} min={22} max={46} flat={false} />
        {/* The Hall of Prayer for Good Harvests, Temple of Heaven: three round roofs on a three-tier terrace */}
        <rect x="690" y="286" width="160" height="14" />
        <rect x="704" y="274" width="132" height="12" />
        <rect x="716" y="264" width="108" height="10" />
        <rect x="738" y="222" width="64" height="42" />
        <path d="M716 226 Q770 206 824 226 L816 232 H724 Z" />
        <rect x="744" y="200" width="52" height="24" />
        <path d="M726 204 Q770 184 814 204 L806 210 H734 Z" />
        <rect x="752" y="178" width="36" height="24" />
        <path d="M738 182 Q770 162 802 182 L796 188 H744 Z" />
        <circle cx="770" cy="162" r="5" />
        <City seed={625} from={900} to={2940} min={24} max={50} flat={false} />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* A painted gateway (paifang) with three roofs */}
        {[250, 292, 346, 388].map((x) => (
          <rect key={x} x={x} y="236" width="8" height="64" />
        ))}
        <rect x="244" y="244" width="158" height="8" />
        <Eaves x1={250} x2={298} y={238} />
        <Eaves x1={292} x2={354} y={226} lift={12} />
        <Eaves x1={348} x2={396} y={238} />
        {/* Willows: a trunk and a soft, drooping crown */}
        {[120, 560, 1260].map((x) => (
          <g key={x}>
            <rect x={x - 2} y="246" width="4" height="54" />
            <path d={`M${x - 30} 286 C${x - 34} 250 ${x - 20} 224 ${x} 222 C${x + 20} 224 ${x + 34} 250 ${x + 30} 286 C${x + 20} 276 ${x + 12} 280 ${x} 284 C${x - 12} 280 ${x - 20} 276 ${x - 30} 286 Z`} />
          </g>
        ))}
      </g>
      <g className="w-win">
        <rect className="w-win-t" x="760" y="236" width="20" height="5" />
      </g>
    </>
  );
}

/** Seoul: Bukhansan's peaks, N Seoul Tower on Namsan, a tall tapering tower and Gwanghwamun Gate. */
export function Seoul({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.78">
        <path d="M-200 300 L40 214 L120 236 L230 176 L320 214 L420 190 L520 240 L640 300 Z" />
        {/* Namsan, with N Seoul Tower */}
        <path d="M520 300 C600 236 660 206 720 204 C780 206 860 244 960 300 Z" />
        <rect x="716" y="128" width="8" height="78" />
        <path d="M706 140 H734 L730 158 H710 Z" />
        <rect x="719" y="76" width="2" height="54" />
        <City seed={631} from={900} to={2940} min={40} max={100} />
      </g>
      <g fill={`url(#${id}mid)`}>
        <City seed={633} from={-1500} to={2940} min={30} max={84} />
        {/* A slender tower that tapers to a point */}
        <path d="M1166 300 L1174 116 Q1182 44 1190 116 L1198 300 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* Gwanghwamun: a stone base with three arches and a two-storey roof */}
        <rect x="300" y="252" width="260" height="48" />
        <g fill="var(--w-haze, #000)" opacity="0.35">
          {[350, 418, 486].map((x) => (
            <path key={x} d={`M${x} 300 v-24 a12 14 0 0 1 24 0 v24 Z`} />
          ))}
        </g>
        <Eaves x1={290} x2={570} y={254} lift={12} depth={6} />
        <rect x="346" y="218" width="168" height="30" />
        <Eaves x1={334} x2={526} y={220} lift={12} depth={7} />
        <rect x="420" y="196" width="20" height="8" />
        {/* Pines */}
        {[120, 700, 1320].map((x) => (
          <g key={x}>
            <rect x={x - 2} y="246" width="4" height="54" />
            <path d={`M${x - 30} 252 Q${x} 226 ${x + 30} 252 Z M${x - 22} 238 Q${x} 214 ${x + 22} 238 Z`} />
          </g>
        ))}
      </g>
      <g className="w-win">
        <rect className="w-win-t" x="712" y="146" width="16" height="4" />
      </g>
    </>
  );
}

/** Moscow: the Kremlin wall and Spasskaya Tower, St Basil's onion domes and a tall stepped tower. */
export function Moscow({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <City seed={641} min={30} max={70} />
        {/* A tall stepped tower with a spire */}
        <rect x="1180" y="190" width="120" height="110" />
        <rect x="1204" y="140" width="72" height="52" />
        <rect x="1222" y="104" width="36" height="38" />
        <path d="M1228 104 L1240 50 L1252 104 Z" />
        <rect x="1239" y="30" width="2" height="22" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* The Kremlin wall with swallowtail battlements */}
        <rect x="60" y="262" width="720" height="38" />
        {Array.from({ length: 45 }, (_, k) => (
          <path key={k} d={`M${62 + k * 16} 262 v-9 l3 3 l3 -3 v9 Z`} />
        ))}
        {/* Spasskaya Tower */}
        <rect x="538" y="196" width="44" height="66" />
        <rect x="544" y="158" width="32" height="40" />
        <rect x="550" y="132" width="20" height="28" />
        <path d="M550 132 L560 76 L570 132 Z" />
        <circle className="w-win-t" cx="560" cy="72" r="4" />
        <rect x="156" y="220" width="30" height="44" />
        <path d="M156 220 L171 186 L186 220 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* St Basil's Cathedral: a tall tented tower among onion domes */}
        <rect x="880" y="252" width="250" height="48" />
        <rect x="992" y="170" width="28" height="84" />
        <path d="M992 170 L1006 98 L1020 170 Z" />
        <Onion cx={1006} top={100} w={6} />
        {[
          [910, 206, 13],
          [948, 186, 15],
          [1064, 184, 15],
          [1102, 210, 13],
        ].map(([cx, top, w]) => (
          <g key={cx}>
            <rect x={cx - w + 3} y={top} width={(w - 3) * 2} height={252 - top} />
            <Onion cx={cx} top={top} w={w} />
          </g>
        ))}
        {/* Birches */}
        {[120, 360, 1320].map((x) => (
          <g key={x}>
            <rect x={x - 2} y="230" width="4" height="70" />
            <ellipse cx={x} cy="228" rx="18" ry="30" />
          </g>
        ))}
      </g>
      <g className="w-win">
        <rect x="556" y="210" width="8" height="10" rx="4" />
        <rect className="w-win-t" x="1234" y="150" width="12" height="4" />
      </g>
    </>
  );
}

/** Istanbul: domes and minarets of the old city, the Galata Tower and the bridge over the Bosphorus. */
export function Istanbul({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <path d="M-200 300 L200 246 L520 266 L900 236 L1500 270 L1700 300 Z" />
        {/* The Bosphorus Bridge */}
        <rect x="880" y="250" width="600" height="6" />
        <rect x="996" y="168" width="8" height="132" />
        <rect x="1356" y="168" width="8" height="132" />
        <path d="M1000 170 Q1180 240 1360 170 L1360 174 Q1180 244 1000 174 Z" />
        <path d="M880 244 L1000 170 L1000 174 L880 248 Z M1360 170 L1480 244 L1480 248 L1360 174 Z" />
        {[1060, 1120, 1180, 1240, 1300].map((x) => {
          const t = (x - 1000) / 360;
          const y = (1 - t) * (1 - t) * 170 + 2 * t * (1 - t) * 240 + t * t * 170;
          return <rect key={x} x={x} y={y} width="1.5" height={250 - y} />;
        })}
      </g>
      <g fill={`url(#${id}mid)`}>
        <City seed={651} from={-1500} to={600} min={24} max={52} flat={false} />
        {/* The Galata Tower */}
        <rect x="244" y="170" width="32" height="130" />
        <rect x="240" y="164" width="40" height="8" />
        <path d="M244 164 L260 120 L276 164 Z" />
        <City seed={653} from={1500} to={2940} min={24} max={52} flat={false} />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* A great mosque: cascading domes and six minarets */}
        <rect x="520" y="250" width="340" height="50" />
        <rect x="600" y="216" width="180" height="36" />
        <Dome cx={690} y={218} r={62} h={0.78} />
        <Dome cx={612} y={236} r={28} />
        <Dome cx={768} y={236} r={28} />
        <Dome cx={548} y={252} r={18} />
        <Dome cx={832} y={252} r={18} />
        <rect x="688" y="152" width="4" height="20" />
        {[500, 560, 820, 880].map((x, i) => (
          <Minaret key={x} x={x} top={i === 0 || i === 3 ? 140 : 122} />
        ))}
        {/* Cypress trees */}
        {[120, 1180, 1300].map((x) => (
          <path key={x} d={`M${x - 8} 300 Q${x - 10} 240 ${x} 206 Q${x + 10} 240 ${x + 8} 300 Z`} />
        ))}
      </g>
      <g className="w-win">
        <rect className="w-win-t" x="252" y="184" width="16" height="4" />
        <rect x="660" y="230" width="60" height="4" />
      </g>
    </>
  );
}

/** Indonesia: a smoking volcano over rice terraces, a Balinese split gate, a tiered temple and Jakarta's Monas. */
export function Bali({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.8">
        <path d="M120 300 L470 154 L500 148 L530 150 L560 156 L900 300 Z" />
        <g opacity="0.45">
          <ellipse cx="512" cy="128" rx="26" ry="12" />
          <ellipse cx="540" cy="104" rx="34" ry="14" />
          <ellipse cx="580" cy="78" rx="42" ry="16" />
        </g>
        <City seed={661} from={1000} to={2940} min={40} max={110} />
        {/* Monas, the National Monument, with its golden flame */}
        <rect x="1110" y="272" width="80" height="28" />
        <path d="M1124 272 Q1150 252 1176 272 Z" />
        <path d="M1144 262 L1147 104 H1153 L1156 262 Z" />
        <path className="w-win-t" d="M1144 104 Q1150 84 1156 104 Z" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* Rice terraces stepping down the hill */}
        <path d="M-200 300 V250 H20 L34 256 H150 L164 262 H270 L284 268 H380 L394 274 H470 L520 300 Z" />
        <City seed={663} from={1300} to={2940} min={22} max={44} flat={false} />
      </g>
      <g fill={`url(#${id}near)`}>
        {/* A candi bentar: a gate split in two */}
        {[-1, 1].map((d) => (
          <path key={d} d={d < 0 ? "M370 300 V250 L376 246 V226 L382 222 V198 L388 194 V172 L400 168 L432 168 V300 Z" : "M494 300 V250 L488 246 V226 L482 222 V198 L476 194 V172 L464 168 L448 168 V300 Z"} />
        ))}
        {/* A meru: a temple tower with many thatched roofs */}
        <rect x="700" y="270" width="60" height="30" />
        <rect x="724" y="160" width="12" height="110" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <path key={k} d={`M${692 + k * 5} ${262 - k * 15} L${730} ${250 - k * 15} L${768 - k * 5} ${262 - k * 15} Z`} />
        ))}
        <g style={{ color: "var(--w-near)" }}>
          {[160, 600, 940, 1300].map((x, i) => (
            <Palm key={x} x={x} h={70 + (i % 2) * 14} lean={i % 2 ? -7 : 6} />
          ))}
        </g>
      </g>
    </>
  );
}

/** East Africa: Mount Kilimanjaro's snows, acacias and giraffes on the savanna, and Nairobi's towers. */
export function Kilimanjaro({ id }: P) {
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.8">
        <path d="M-120 300 L360 176 Q520 150 680 170 L1100 300 Z" />
        <path d="M396 170 Q520 146 648 166 L620 176 L590 168 L560 180 L520 170 L480 182 L446 172 L420 180 Z" fill="#fff" opacity="0.72" />
        <path d="M900 300 L1000 262 L1060 276 L1200 300 Z" />
      </g>
      <g fill={`url(#${id}mid)`}>
        {/* Nairobi, with a round tower and its rooftop disc */}
        <City seed={671} from={1080} to={2940} min={30} max={90} />
        <rect x="1260" y="156" width="26" height="144" />
        <ellipse cx="1273" cy="154" rx="24" ry="6" />
        <rect x="1271" y="130" width="4" height="20" />
        {/* Tall savanna grass */}
        <path d="M-1500 300 L-1500 290 Q-200 282 1080 292 L1080 300 Z" />
      </g>
      <g fill={`url(#${id}near)`}>
        <Acacia x={180} h={76} w={70} />
        <Acacia x={620} h={62} w={54} />
        <Acacia x={980} h={84} w={78} />
        <Giraffe x={380} s={0.9} />
        <Giraffe x={440} s={0.75} />
        <Giraffe x={1160} s={0.85} />
      </g>
      <g className="w-win">
        <rect className="w-win-t" x="1266" y="170" width="14" height="4" />
      </g>
    </>
  );
}

/** Amsterdam: tall canal houses with stepped and bell gables, an arched bridge over the canal, and windmills. */
export function Amsterdam({ id }: P) {
  const houses: ReactNode[] = [];
  const wins: ReactNode[] = [];
  let x = 60;
  let k = 0;
  while (x < 1180) {
    const w = 34 + ((k * 7) % 12);
    const h = 112 + ((k * 23) % 44);
    const top = 300 - h;
    const style = k % 3;
    houses.push(<rect key={`b${k}`} x={x} y={top} width={w} height={h} />);
    if (style === 0)
      houses.push(<path key={`g${k}`} d={`M${x} ${top} V${top - 8} H${x + w * 0.2} V${top - 16} H${x + w * 0.35} V${top - 24} H${x + w * 0.65} V${top - 16} H${x + w * 0.8} V${top - 8} H${x + w} V${top} Z`} />);
    else if (style === 1) houses.push(<path key={`g${k}`} d={`M${x} ${top} Q${x + 2} ${top - 12} ${x + w * 0.3} ${top - 14} Q${x + w * 0.5} ${top - 30} ${x + w * 0.7} ${top - 14} Q${x + w - 2} ${top - 12} ${x + w} ${top} Z`} />);
    else houses.push(<path key={`g${k}`} d={`M${x} ${top} L${x + w / 2} ${top - 20} L${x + w} ${top} Z`} />);
    for (let row = 0; row < Math.floor((h - 30) / 22); row += 1)
      for (const c of [0.2, 0.6]) wins.push(<rect key={`w${k}-${row}-${c}`} className={(k + row) % 9 === 0 ? "w-win-t" : undefined} x={x + w * c} y={top + 10 + row * 22} width={w * 0.2} height="10" />);
    x += w + 2;
    k += 1;
  }
  return (
    <>
      <g fill={`url(#${id}far)`} opacity="0.85">
        <City seed={681} min={30} max={60} flat={false} />
        <Windmill x={1300} h={70} turn={12} />
      </g>
      <g fill={`url(#${id}mid)`}>{houses}</g>
      <g fill={`url(#${id}near)`}>
        {/* An arched brick bridge over the canal */}
        <path d="M560 300 V272 Q640 246 720 272 V300 H700 Q640 262 580 300 Z" />
        <rect x="550" y="266" width="180" height="6" />
        {/* Bicycles leaning on the rail */}
        {[600, 650].map((bx) => (
          <g key={bx}>
            <circle cx={bx} cy="258" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" style={{ color: "var(--w-near)" }} />
            <circle cx={bx + 18} cy="258" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" style={{ color: "var(--w-near)" }} />
            <path d={`M${bx} 258 L${bx + 8} 248 L${bx + 18} 258 M${bx + 8} 248 H${bx + 16}`} stroke="currentColor" strokeWidth="1.6" fill="none" style={{ color: "var(--w-near)" }} />
          </g>
        ))}
        <Windmill x={1240} h={96} turn={30} />
        {[300, 900].map((tx) => (
          <g key={tx}>
            <rect x={tx - 2} y="240" width="4" height="60" />
            <ellipse cx={tx} cy="236" rx="22" ry="24" />
          </g>
        ))}
      </g>
      <g className="w-win">{wins}</g>
    </>
  );
}
