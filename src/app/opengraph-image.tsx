import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "پایگاه رسمی حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان · تأسیس ۱۳۲۰ خورشیدی مطابق نشان";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default function OpenGraphImage() {
  const emblem = fs.readFileSync(path.join(process.cwd(), "public/images/hosseiniyeh-seal.jpg"));
  const font = fs.readFileSync(path.join(process.cwd(), "public/fonts/vazirmatn-arabic.ttf"));
  const emblemData = `data:image/jpeg;base64,${emblem.toString("base64")}`;
  return new ImageResponse(
    <div dir="rtl" style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 52, padding: "58px 72px", position: "relative", overflow: "hidden", color: "#f9f2df", background: "linear-gradient(130deg,#071b15 0%,#0c2a1f 58%,#183d2c 100%)", fontFamily: "Vazirmatn" }}>
      <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 999, right: -270, top: -380, border: "1px solid rgba(220,195,130,.22)" }} />
      <div style={{ position: "absolute", width: 550, height: 550, borderRadius: 999, left: -255, bottom: -340, border: "1px solid rgba(220,195,130,.16)" }} />
      <img src={emblemData} alt="نشان حسینیه حضرت موسی بن جعفر (ع) روستای سیوجان" width="360" height="360" style={{ width: 360, height: 360, objectFit: "cover", borderRadius: 999, border: "6px solid #c6a65c", boxShadow: "0 0 0 14px rgba(198,166,92,.12)" }} />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, position: "relative", textAlign: "right" }}>
        <span style={{ color: "#d5bd7e", fontSize: 20, letterSpacing: 1, fontWeight: 600 }}>پایگاه رسمی هیئت و مؤسسه</span>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontSize: 43, lineHeight: 1.55, fontWeight: 700 }}>
          <span>حسینیه حضرت موسی بن جعفر</span>
          <span style={{ color: "#dfc57d", fontSize: 36 }}>علیه‌السلام، روستای سیوجان</span>
        </div>
        <span style={{ marginTop: 28, color: "#c3d0c3", fontSize: 22 }}>خانه‌ی ارادت، خدمت و همدلی</span>
        <span style={{ marginTop: 14, color: "#d5bd7e", fontSize: 20 }}>تأسیس ۱۳۲۰ خورشیدی</span>
        <span style={{ marginTop: 8, color: "#d5bd7e", fontSize: 18 }}>مطابق نوشته‌ی روی نشان</span>
      </div>
    </div>,
    { ...size, fonts: [{ name: "Vazirmatn", data: font, weight: 400, style: "normal" }] },
  );
}
