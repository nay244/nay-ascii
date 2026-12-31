import { PIPELINE_LINKS, PIPELINE_STAGES, WAVES } from "@/content/figures";
import { BASE_PATH } from "@/lib/base";
import { Box, Drawing, Fig, Line, T } from "./Fig";

export const AzureAfter = () => (
  <Drawing name="azure" label="After: three active firewalls behind one load balancer, with two zones">
    <Line d="M112 200H150M150 200V84H190M150 200H190M150 200V316H190M340 84H380V316H340M340 200H410M508 200H540" />
    <Box x={24} y={160} w={88} h={80}>Outside</Box>
    <Box x={190} y={56} w={150} h={56}>Firewall 1</Box>
    <Box x={190} y={172} w={150} h={56}>Firewall 2</Box>
    <Box x={190} y={288} w={150} h={56}>Firewall 3</Box>
    <circle cx="459" cy="200" r="49" className="hot" />
    <T x={459} y={195} className="on">Load</T>
    <T x={459} y={215} className="on">balancer</T>
    <Box x={540} y={160} w={76} h={80}>Inside</Box>
    <T x={265} y={380} className="dim">All three active</T>
  </Drawing>
);

export const AzureBefore = () => (
  <Drawing name="azure-before" label="Before: one active firewall and one on standby, with four zones">
    <Line d="M112 200H150M150 200V130H190M340 130H420M420 130V84H480M420 130V200H480M420 130V316H480" />
    <Line d="M150 200V270H190" className="dash" />
    <Box x={24} y={160} w={88} h={80}>Outside</Box>
    <Box x={190} y={102} w={150} h={56}>Active</Box>
    <rect x="190" y="242" width="150" height="56" rx="8" className="dash" />
    <T x={265} y={276} className="dim">Standby</T>
    <Box x={480} y={56} w={136} h={56}>DMZ</Box>
    <Box x={480} y={172} w={136} h={56}>Inside</Box>
    <Box x={480} y={288} w={136} h={56}>Vendor</Box>
    <T x={265} y={380} className="dim">Only one carries traffic</T>
  </Drawing>
);

// Lines run from the middle of one box to the middle of the next, under the boxes. From the left column they
// go down first, so the two that leave Jenkins share a trunk; the rest turn halfway across.
function link([from, to]: [string, string]) {
  const a = PIPELINE_STAGES.find((s) => s.name === from)!, b = PIPELINE_STAGES.find((s) => s.name === to)!;
  return `M${a.x} ${a.y}${a.x < 200 ? "" : `H${(a.x + b.x) / 2}`}V${b.y}H${b.x}`;
}

export const Servicenow = () => (
  <Drawing name="servicenow" height={416} label="The pipeline's nine stages, from ServiceNow to Power BI. Jenkins and DBT feed both the clean Redshift tables and Power Automate, and both lead to Power BI.">
    <Line d={PIPELINE_LINKS.map(link).join("")} />
    {PIPELINE_STAGES.map(({ name, x, y }) => <Box key={name} x={x - 85} y={y - 28} w={170} h={56} hot={name === "Power BI"}>{name}</Box>)}
  </Drawing>
);

export const Hyperv = () => (
  <Drawing name="hyperv" label={`213 servers moved in five waves: about ${WAVES.map(([, n]) => n).join(", ")}`}>
    <T x={24} y={58} className="lead" anchor="start">213 servers, moved in five waves</T>
    {WAVES.map(([name, n], i) => {
      const y = 92 + i * 54, w = Math.round(n * 3.7);
      return (
        <g key={name}>
          <T x={24} y={y + 24} anchor="start">{name}</T>
          <rect x="190" y={y} width={w} height="34" rx="5" className="hot" />
          <T x={202 + w} y={y + 23} className="dim" anchor="start">{`about ${n}`}</T>
        </g>
      );
    })}
  </Drawing>
);

const Phone = ({ shot, alt }: { shot: string; alt: string }) => <img src={`${BASE_PATH}/static/calcie/${shot}.jpg`} alt={alt} width="644" height="1400" loading="lazy" />;

// Real screens, showing made-up demo data.
export const Calcie = () => (
  <Fig name="calcie" className="phones">
    <Phone shot="live" alt="Calcie during a workout, logging sets of an incline dumbbell press" />
    <Phone shot="home" alt="Calcie's Home screen, with 705 Calories left for the day" />
    <Phone shot="scan" alt="Calcie's estimate for a photographed meal" />
  </Fig>
);

export const Techconcepts = () => (
  <Fig name="techconcepts" className="shot">
    <img src={`${BASE_PATH}/static/techconcepts/home.jpg`} alt="TechConcepts asks: You press Enter. Then what? Below, a laptop, the internet's routers, a DNS resolver and a web server, joined by cables" width="1400" height="930" loading="lazy" />
  </Fig>
);
