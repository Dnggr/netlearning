import { ImageResponse } from "next/og";
import { totals } from "@/content";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const wires = ["#e8731a", "#2e9b57", "#2563c9", "#a8693c"];

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#14233b", color: "#ffffff", padding: 72 }}>
        <div style={{ display: "flex", gap: 10 }}>
          {wires.map((c) => (
            <div key={c} style={{ width: 252, height: 16, background: c, borderRadius: 8 }} />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -2 }}>{SITE.name}</div>
          <div style={{ fontSize: 44, color: "#9fb8d8", marginTop: 8 }}>{SITE.tagline}</div>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 30, color: "#cfdcec" }}>
          <span>{totals.modules} modules</span>
          <span style={{ color: "#5a7196" }}>/</span>
          <span>{totals.lessons} lessons</span>
          <span style={{ color: "#5a7196" }}>/</span>
          <span>nothing to install</span>
          <span style={{ color: "#5a7196" }}>/</span>
          <span>free</span>
        </div>
      </div>
    ),
    size,
  );
}
