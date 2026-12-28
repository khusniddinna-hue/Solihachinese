import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { untilText } from "@/lib/payments";

// Sertifikat rasmi (PNG). Havolani o‘quvchi boshqalarga ham yuboradi, shuning uchun kirish talab qilinmaydi: kodni taxmin qilib bo‘lmaydi.
const SHARDS = 512; // scripts/assets.mjs bilan bir xil
const W = 1600, H = 1130;

type Assets = { fonts: { name: string; data: ArrayBuffer; weight: 400 | 700 }[]; };
let assets: Promise<Assets> | undefined;

async function loadFonts(origin: string): Promise<Assets> {
  const files = (["latin", "latin-ext", "cyrillic"] as const).flatMap((set) => ([400, 700] as const).map((weight) => ({ set, weight })));
  return { fonts: await Promise.all(files.map(async ({ set, weight }) => {
    const res = await fetch(`${origin}/fonts/onest-${set}-${weight}.woff`);
    if (!res.ok) throw new Error(`Shrift ${res.status}`);
    return { name: `Onest ${set}`, data: await res.arrayBuffer(), weight };
  })) };
}

/** Iyeroglif shrifti og‘ir (MB), shuning uchun belgilar chiziqlaridan SVG qilib chiziladi. */
async function glyph(origin: string, char: string, color: string) {
  const res = await fetch(`${origin}/strokes/${char.codePointAt(0)! % SHARDS}.json`);
  const strokes: string[] | undefined = res.ok ? (await res.json())[char]?.strokes : undefined;
  if (!strokes) return null;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><g fill="${color}" transform="translate(0 900) scale(1 -1)">${strokes.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const [c] = await db()`select name, title, hanzi, code, issued_at from certificates where code = ${(await params).code}`;
  if (!c) return new Response("Sertifikat topilmadi", { status: 404 });
  const origin = new URL(req.url).origin;
  assets ??= loadFonts(origin);
  assets.catch(() => { assets = undefined; });
  const chars = [...(c.hanzi as string)].slice(0, 4);
  const [{ fonts }, seal, ...hanzi] = await Promise.all([
    assets, Promise.all([..."中文"].map((x) => glyph(origin, x, "#ffffff"))), ...chars.map((x) => glyph(origin, x, "#b8272c")),
  ]);
  const corner = (pos: object) => <div style={{ position: "absolute", width: 70, height: 70, border: "4px solid #d9b26a", display: "flex", ...pos }} />;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#fffaf0", padding: 36, fontFamily: "Onest latin, Onest latin-ext, Onest cyrillic", color: "#211a1c" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", border: "10px solid #b8272c", position: "relative", padding: "84px 90px 0" }}>
        <div style={{ position: "absolute", top: 14, left: 14, right: 14, bottom: 14, border: "2px solid #d9b26a", display: "flex" }} />
        {corner({ top: 14, left: 14 })}{corner({ top: 14, right: 14 })}{corner({ bottom: 14, left: 14 })}{corner({ bottom: 14, right: 14 })}
        <div style={{ display: "flex", height: 130 }}>{hanzi.map((src, i) => src && <img key={i} src={src} width={130} height={130} alt="" />)}</div>
        <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: 10, color: "#b8272c", marginTop: 16 }}>SERTIFIKAT</div>
        <div style={{ fontSize: 30, color: "#6f6467", marginTop: 34 }}>Ushbu sertifikat</div>
        <div style={{ display: "flex", justifyContent: "center", textAlign: "center", fontSize: c.name.length > 32 ? 50 : 70, fontWeight: 700, marginTop: 12, paddingBottom: 14, borderBottom: "3px solid #d9b26a", minWidth: 800 }}>{c.name}</div>
        <div style={{ fontSize: 30, color: "#6f6467", marginTop: 30 }}>xitoy tili kursining quyidagi bo‘limini to‘liq tugatgani uchun beriladi</div>
        <div style={{ display: "flex", justifyContent: "center", textAlign: "center", fontSize: c.title.length > 45 ? 34 : 46, fontWeight: 700, marginTop: 14 }}>{c.title}</div>
        <div style={{ position: "absolute", left: 120, right: 120, bottom: 104, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 28 }}><b>{untilText(c.issued_at)}</b><span style={{ color: "#6f6467", fontSize: 22, marginTop: 6 }}>№ {c.code}</span></div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: 34, fontWeight: 700, marginRight: 24 }}>Soliha Chinese</span>
            <div style={{ display: "flex", flexDirection: "column", background: "#b8272c", borderRadius: 10, padding: 10, transform: "rotate(-5deg)" }}>
              {seal.map((src, i) => src && <img key={i} src={src} width={64} height={64} alt="" />)}
            </div>
          </div>
        </div>
      </div>
    </div>,
    { width: W, height: H, fonts: fonts.map((f) => ({ ...f, style: "normal" as const })), headers: { "Cache-Control": "public, max-age=86400", "Content-Disposition": 'inline; filename="sertifikat.png"' } },
  );
}
