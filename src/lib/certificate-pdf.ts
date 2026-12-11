/**
 * The Wisdawn certificate as a real PDF: A4 landscape, vector type and artwork, a unique
 * certificate code and a QR code that opens the verification page with the details filled in.
 * Fonts (all under the SIL Open Font License) are loaded only when a certificate is made.
 */
import { PDFDocument, rgb, degrees, LineCapStyle, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import QRCode from "qrcode";

export type CertificateData = {
  name: string;
  levelCode: string; // "Pre-A1"
  levelName: string; // "Foundations"
  outcomes: string[];
  score: number;
  dateISO: string; // date the final assessment was passed
  lessons: number;
  units: number;
  code: string;
  verifyUrl: string;
};

const NAVY = rgb(0.071, 0.102, 0.361); // #121a5c
const BLUE = rgb(0.133, 0.204, 0.722); // #2234b8
const GOLD = rgb(0.851, 0.596, 0.118); // #d9981e
const GOLD_SOFT = rgb(0.949, 0.82, 0.553);
const INK = rgb(0.2, 0.22, 0.32);
const MUTED = rgb(0.42, 0.44, 0.53);
const PAPER = rgb(1, 0.992, 0.969);

async function bytes(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url}`);
  return new Uint8Array(await res.arrayBuffer());
}

function center(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = INK) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (page.getWidth() - w) / 2, y, size, font, color });
}

/** Text with letter spacing, centred on cx. */
function spaced(page: PDFPage, text: string, cx: number, y: number, font: PDFFont, size: number, tracking: number, color = NAVY) {
  const widths = [...text].map((c) => font.widthOfTextAtSize(c, size));
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (text.length - 1);
  let x = cx - total / 2;
  [...text].forEach((c, i) => {
    page.drawText(c, { x, y, size, font, color });
    x += widths[i] + tracking;
  });
}

/** A guilloche rosette: rotated ellipses, the security pattern of banknotes and diplomas. */
function rosette(rx: number, ry: number, n: number) {
  let d = "";
  for (let k = 0; k < n; k++) {
    const a = (k * Math.PI) / n;
    for (let t = 0; t <= 48; t++) {
      const u = (t / 48) * Math.PI * 2;
      const x = rx * Math.cos(u) * Math.cos(a) - ry * Math.sin(u) * Math.sin(a);
      const y = rx * Math.cos(u) * Math.sin(a) + ry * Math.sin(u) * Math.cos(a);
      d += `${t === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += "Z ";
  }
  return d;
}

/** The Wisdawn mark, drawn at (x, y) = bottom-left, size s. */
function mark(page: PDFPage, x: number, y: number, s: number) {
  const k = s / 64;
  // tile (SVG coordinates: y grows downwards from the top-left corner we pass)
  page.drawSvgPath("M17 2 H47 A15 15 0 0 1 62 17 V47 A15 15 0 0 1 47 62 H17 A15 15 0 0 1 2 47 V17 A15 15 0 0 1 17 2 Z", { x, y: y + s, scale: k, color: BLUE });
  const P = (px: number, py: number) => ({ x: x + px * k, y: y + s - py * k });
  const pts = [P(14, 25), P(22.5, 45), P(32, 31), P(41.5, 45), P(50, 25)];
  for (let i = 0; i < pts.length - 1; i++) page.drawLine({ start: pts[i], end: pts[i + 1], thickness: 7 * k, color: rgb(1, 1, 1), lineCap: LineCapStyle.Round });
  page.drawCircle({ ...P(50, 13.8), size: 5.2 * k, color: rgb(1, 0.769, 0.227) });
}

export async function makeCertificatePdf(d: CertificateData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`Wisdawn certificate: ${d.name}, ${d.levelCode} ${d.levelName}`);
  pdf.setAuthor("Wisdawn");
  pdf.setSubject(`Certificate ${d.code}`);
  pdf.setCreator("Wisdawn");
  pdf.setKeywords(["Wisdawn", "certificate", "English", d.levelCode, d.code]);

  const [sansB, sans, serifB, serifI, mono] = await Promise.all(
    ["BricolageGrotesque-Bold", "BricolageGrotesque-Regular", "CrimsonPro-Bold", "CrimsonPro-Italic", "GeistMono-Regular"].map(async (f) => pdf.embedFont(await bytes(`/fonts/${f}.ttf`), { subset: true })),
  );

  const page = pdf.addPage([841.89, 595.28]);
  const W = page.getWidth();
  const H = page.getHeight();

  // Paper, frame and corner patterns
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: PAPER });
  page.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: NAVY, borderWidth: 7 });
  page.drawRectangle({ x: 30, y: 30, width: W - 60, height: H - 60, borderColor: GOLD, borderWidth: 1.2 });
  page.drawRectangle({ x: 34, y: 34, width: W - 68, height: H - 68, borderColor: GOLD_SOFT, borderWidth: 0.5 });
  for (const [cx, cy] of [
    [34, 34],
    [W - 34, 34],
    [34, H - 34],
    [W - 34, H - 34],
  ])
    page.drawSvgPath(rosette(40, 13, 18), { x: cx, y: cy, borderColor: GOLD_SOFT, borderWidth: 0.35, borderOpacity: 0.9 });

  // Header: mark and name on the left, certificate number on the right
  mark(page, 62, H - 102, 40);
  page.drawText("W\u0131sdawn", { x: 112, y: H - 90, size: 24, font: sansB, color: NAVY });
  page.drawCircle({ x: 112 + sansB.widthOfTextAtSize("W", 24) + sansB.widthOfTextAtSize("ı", 24) / 2, y: H - 72.5, size: 2.6, color: rgb(1, 0.769, 0.227) });
  page.drawText("Learn something new every day", { x: 113, y: H - 103, size: 8.5, font: sans, color: MUTED });
  const no = `Certificate No. ${d.code}`;
  page.drawText(no, { x: W - 62 - mono.widthOfTextAtSize(no, 8.5), y: H - 80, size: 8.5, font: mono, color: MUTED });

  // Title
  spaced(page, "CERTIFICATE OF ACHIEVEMENT", W / 2, H - 160, sansB, 22, 3.2, NAVY);
  page.drawLine({ start: { x: W / 2 - 60, y: H - 175 }, end: { x: W / 2 + 60, y: H - 175 }, thickness: 1.4, color: GOLD });
  center(page, "This certifies that", H - 205, serifI, 15, MUTED);

  // Name: shrink to fit long names
  let nameSize = 46;
  while (serifB.widthOfTextAtSize(d.name, nameSize) > W - 220 && nameSize > 22) nameSize -= 2;
  center(page, d.name, H - 258, serifB, nameSize, NAVY);
  const nw = Math.min(W - 220, serifB.widthOfTextAtSize(d.name, nameSize) + 60);
  page.drawLine({ start: { x: (W - nw) / 2, y: H - 272 }, end: { x: (W + nw) / 2, y: H - 272 }, thickness: 0.8, color: GOLD });

  center(page, "has successfully completed the Wisdawn English course", H - 298, serifI, 15, INK);
  center(page, `${d.levelCode} ${d.levelName}`, H - 332, sansB, 26, BLUE);
  center(page, `Level aligned with CEFR ${d.levelCode}  ·  ${d.units} units, ${d.lessons} lessons  ·  Final assessment score ${d.score}%`, H - 354, sans, 10.5, INK);

  // What the holder can do
  const can = d.outcomes.slice(0, 4);
  page.drawText("The holder can:", { x: 120, y: H - 386, size: 9.5, font: sansB, color: NAVY });
  can.forEach((o, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 120 + col * 310;
    const y = H - 403 - row * 15;
    page.drawCircle({ x: x + 2, y: y + 3, size: 1.6, color: GOLD });
    let text = o;
    while (sans.widthOfTextAtSize(text, 9) > 296 && text.length > 10) text = `${text.slice(0, -2).trimEnd()}…`;
    page.drawText(text, { x: x + 9, y, size: 9, font: sans, color: INK });
  });

  // Footer: date, seal, verification
  const date = new Date(`${d.dateISO.slice(0, 10)}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  page.drawText(date, { x: 120, y: 102, size: 12, font: sansB, color: NAVY });
  page.drawLine({ start: { x: 120, y: 96 }, end: { x: 300, y: 96 }, thickness: 0.7, color: MUTED });
  page.drawText("Date of issue", { x: 120, y: 83, size: 8.5, font: sans, color: MUTED });

  // Seal: rosette ring, navy disc, the mark, and the words around the edge
  const sx = W / 2;
  const sy = 104;
  page.drawSvgPath(rosette(46, 17, 24), { x: sx, y: sy, borderColor: GOLD, borderWidth: 0.4, borderOpacity: 0.9 });
  page.drawCircle({ x: sx, y: sy, size: 33, color: NAVY, borderColor: GOLD, borderWidth: 1.5 });
  page.drawCircle({ x: sx, y: sy, size: 29, borderColor: GOLD_SOFT, borderWidth: 0.5 });
  mark(page, sx - 12, sy - 9, 24);
  const ring = "WISDAWN  ·  CERTIFIED  ·  ";
  const r = 22;
  [...ring].forEach((c, i) => {
    const a = Math.PI / 2 + (i / ring.length) * Math.PI * 2 * -1 + 0.35;
    page.drawText(c, { x: sx + r * Math.cos(a) - 2, y: sy + r * Math.sin(a) - 2, size: 5, font: sansB, color: GOLD_SOFT, rotate: degrees((a * 180) / Math.PI - 90) });
  });

  // QR code to the verification page
  const qr = await QRCode.toDataURL(d.verifyUrl, { margin: 0, width: 300, errorCorrectionLevel: "M", color: { dark: "#121a5cff", light: "#fffdf7ff" } });
  const png = await pdf.embedPng(qr);
  const qs = 64;
  page.drawImage(png, { x: W - 120 - qs, y: 82, width: qs, height: qs });
  page.drawText("Scan to verify", { x: W - 120 - qs - 2 - sans.widthOfTextAtSize("Scan to verify", 8.5) - 8, y: 128, size: 8.5, font: sansB, color: NAVY });
  const host = d.verifyUrl.replace(/^https?:\/\//, "").split("?")[0];
  page.drawText(host, { x: W - 120 - qs - 10 - sans.widthOfTextAtSize(host, 7.5), y: 116, size: 7.5, font: sans, color: MUTED });
  page.drawText(d.code, { x: W - 120 - qs - 10 - mono.widthOfTextAtSize(d.code, 7.5), y: 104, size: 7.5, font: mono, color: MUTED });

  // Small print
  center(page, "Issued by Wisdawn on completion of the level and its final assessment. The level is an estimate aligned with the Common European Framework of Reference (CEFR);", 52, sans, 6.8, MUTED);
  center(page, "it is not an official CEFR examination. Check this certificate with its code and the holder's name at the address above.", 43, sans, 6.8, MUTED);

  return pdf.save();
}
