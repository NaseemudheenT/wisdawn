import { ImageResponse } from "next/og";

export const alt = "Wisdawn: learn by doing, in every course";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares a Wisdawn link: a dawn rising over the horizon, and the name. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "linear-gradient(180deg, #070d3d 0%, #16228a 58%, #3b4fd8 100%)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 250, top: 400, width: 700, height: 700, borderRadius: 700, background: "radial-gradient(circle, rgba(255,214,140,0.95) 0%, rgba(255,170,90,0.55) 28%, rgba(120,110,255,0.0) 62%)", display: "flex" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, height: 2, background: "rgba(255,255,255,0.35)", display: "flex" }} />
        <div style={{ fontSize: 148, fontWeight: 800, color: "#ffffff", letterSpacing: -5, display: "flex" }}>Wisdawn</div>
        <div style={{ marginTop: 10, fontSize: 40, fontWeight: 600, color: "rgba(230,236,255,0.92)", display: "flex" }}>Learn by doing, in every course.</div>
        <div style={{ marginTop: 34, fontSize: 26, color: "rgba(210,220,255,0.75)", display: "flex" }}>Languages · Subjects · Coding · Live classes · Certificates</div>
      </div>
    ),
    { ...size },
  );
}
