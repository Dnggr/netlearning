import { Device } from "@/visuals/Device";

const routes = [
  { path: "M50 70L150 150L260 150L350 80", color: "#e8731a", seconds: 4 },
  { path: "M50 230L150 150L260 150L350 230", color: "#2563c9", seconds: 5.5 },
  { path: "M350 80L260 150L150 150L50 230", color: "#2e9b57", seconds: 7 },
];

// A small network with packets travelling round it. Decoration for the home page.
export function NetworkArt() {
  return (
    <svg viewBox="0 0 400 290" className="w-full" aria-hidden>
      <path d="M50 70L150 150L50 230M150 150H260L350 80M260 150L350 230" fill="none" stroke="var(--ink)" strokeWidth={2.5} />
      <Device kind="pc" x={50} y={70} />
      <Device kind="pc" x={50} y={230} />
      <Device kind="switch" x={150} y={150} />
      <Device kind="router" x={260} y={150} />
      <Device kind="cloud" x={350} y={80} />
      <Device kind="server" x={350} y={230} />
      {routes.map((route) => (
        <circle key={route.path} className="motion-only" r={8} fill={route.color} stroke="var(--ink)" strokeWidth={2}>
          <animateMotion dur={`${route.seconds}s`} repeatCount="indefinite" path={route.path} />
        </circle>
      ))}
    </svg>
  );
}
