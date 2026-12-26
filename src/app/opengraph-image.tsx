import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Wisdawn";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares a Wisdawn link: the W of light on its tile, and the name. */
export default async function OpenGraphImage() {
  const icon = await readFile(join(process.cwd(), "src/app/icon.svg"));
  const src = `data:image/svg+xml;base64,${icon.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "radial-gradient(circle at 50% 32%, #121a4e 0%, #070a26 55%, #020310 100%)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 40, top: 40, right: 40, bottom: 40, border: "2px solid rgba(143,232,255,0.28)", borderRadius: 36, display: "flex" }} />
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered into a picture, not a page */}
        <img src={src} width={230} height={230} alt="" />
        <div style={{ marginTop: 26, fontSize: 96, fontWeight: 700, color: "#ffffff", letterSpacing: -2, display: "flex" }}>Wisdawn</div>
        <div style={{ marginTop: 18, fontSize: 26, color: "rgba(190,215,255,0.75)", display: "flex" }}>Languages · Subjects · Coding · Live classes · Certificates</div>
      </div>
    ),
    { ...size },
  );
}
