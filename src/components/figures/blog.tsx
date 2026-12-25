import { FORECAST, MAP_LAND, MAP_LINKS, MAP_STOPS, ROUTE_STOPS } from "@/content/figures";
import { Box, Drawing, Fig, Line, T } from "./Fig";

export const Japan = () => (
  <Drawing name="japan" label="The route: Tokyo, Osaka, Nara, Osaka, Kyoto, Tokyo, Nikko, Tokyo">
    <Line className="track" d="M430 176C390 250 330 196 236 226C198 236 178 262 150 290" />
    <Line className="track thin" d="M150 290C178 330 214 336 254 330M430 176C430 130 414 104 402 70" />
    {ROUTE_STOPS.map(({ name, x, y, when, anchor, dx, dy }) => (
      <g key={name}>
        <circle cx={x} cy={y} r="9" className="stop" />
        <T x={x + dx} y={y + dy - 1} className="lead" anchor={anchor}>{name}</T>
        <T x={x + dx} y={y + dy + 20} className="dim" anchor={anchor}>{when}</T>
      </g>
    ))}
  </Drawing>
);

// The post's own map, with every stop it has had, including two still to be named.
export const JapanMap = () => (
  <Drawing name="japan-map" height={500} label="A map of the route: lines from Tokyo to Nikko, Kanazawa, Hakone, Osaka and a place to be named, and from Osaka to Kyoto, Nara and another">
    <Line className="land" d={`M${MAP_LAND.map((p) => p.join(" ")).join("L")}Z`} />
    <Line className="track thin" d={MAP_LINKS.map(([a, b]) => `M${MAP_STOPS[a].x} ${MAP_STOPS[a].y}L${MAP_STOPS[b].x} ${MAP_STOPS[b].y}`).join("")} />
    {MAP_STOPS.map(({ name, x, y, side }, i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={name === "Tokyo" ? 9 : 7} className="stop" />
        <T x={x + { left: -16, right: 16, below: 0 }[side]} y={y + (side === "below" ? 32 : 7)} className={name === "?" ? "lead todo" : "lead"} anchor={side === "left" ? "end" : side === "right" ? "start" : "middle"}>{name}</T>
      </g>
    ))}
  </Drawing>
);

export const Japanese = () => <Fig name="japanese" className="kanji" lang="ja"><ruby>漢<rt>かん</rt></ruby><ruby>字<rt>じ</rt></ruby></Fig>;

const px = (i: number) => Math.round((44 + i * 36.8) * 10) / 10, py = (value: number) => Math.round((330 - (value - 25) * 8.6) * 10) / 10;
const points = (values: number[]) => values.map((value, i) => `${px(i)} ${py(value)}`);

export const Wgu = () => (
  <Drawing name="wgu" label="The capstone's forecast of US coffee, tea and spice imports, 2012 to 2027">
    <T x={44} y={44} className="lead" anchor="start">US coffee, tea and spice imports</T>
    <Line className="band" d={`M${[...points(FORECAST.high), ...points(FORECAST.low).reverse()].join("L")}Z`} />
    <Line className="track" d={`M${points(FORECAST.fit).join("L")}`} />
    {FORECAST.real.map((value, i) => <circle key={i} cx={px(i)} cy={py(value)} r="5" className="pt" />)}
    {[0, 5, 10, 15].map((i) => <T key={i} x={px(i)} y={366} className="dim">{2012 + i}</T>)}
  </Drawing>
);

export const Az900 = () => (
  <Drawing name="az900" label="An Azure region holds availability zones, and each zone has its own datacenters">
    <rect x="24" y="30" width="592" height="340" rx="12" className="dash" />
    <T x={48} y={66} className="lead" anchor="start">One Azure region</T>
    {[48, 234, 420].map((x, i) => (
      <g key={x}>
        <rect x={x} y="92" width="172" height="252" rx="8" />
        <T x={x + 86} y={126}>{`Zone ${i + 1}`}</T>
        <Box x={x + 22} y={150} w={128} h={70}>Datacenter</Box>
        <Box x={x + 22} y={238} w={128} h={70}>Datacenter</Box>
      </g>
    ))}
  </Drawing>
);

// The practice file from the Excel course: made-up people and incomes.
export const Data = () => (
  <Fig name="data" className="sheet">
    <p><i>fx</i>=XLOOKUP(&quot;Freeman&quot;, Last, Income)</p>
    <table>
      <thead><tr><th>Last</th><th>Income</th></tr></thead>
      <tbody>
        <tr><td>Aguirre</td><td>$97,919</td></tr>
        <tr><td>Austin</td><td>$133,853</td></tr>
        <tr className="hit"><td>Freeman</td><td>$179,363</td></tr>
      </tbody>
    </table>
  </Fig>
);
