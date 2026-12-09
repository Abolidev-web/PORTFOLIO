import { ImageResponse } from "next/og";

export const alt = "SYED ABOLFAZL — Web Designer & Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#080B12",
          color: "#F4F7FF",
          fontFamily: "Arial, sans-serif",
          padding: "64px 72px",
        }}
      >
        <div style={{ position: "absolute", width: 620, height: 620, borderRadius: 999, right: -150, top: -190, background: "radial-gradient(circle, rgba(23,107,255,.42), rgba(23,107,255,0) 68%)" }} />
        <div style={{ position: "absolute", width: 440, height: 440, borderRadius: 999, right: 90, bottom: -240, border: "1px solid rgba(66,182,255,.28)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: 15, background: "#176BFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 800 }}>S</div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: 3 }}>SYED</span>
                <span style={{ fontSize: 12, letterSpacing: 4, color: "#94A3B8" }}>ABOLFAZL</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 999, border: "1px solid #243554", color: "#42B6FF", fontSize: 15 }}>
              3 YEARS · UI/UX · FULL-STACK
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 920 }}>
            <div style={{ color: "#42B6FF", fontSize: 18, letterSpacing: 3, marginBottom: 18 }}>WEB DESIGNER &amp; DEVELOPER</div>
            <div style={{ fontSize: 70, lineHeight: 1.08, fontWeight: 750, letterSpacing: -2.5 }}>Digital experiences,</div>
            <div style={{ fontSize: 70, lineHeight: 1.15, fontWeight: 750, letterSpacing: -2.5, color: "#42B6FF" }}>built with clarity.</div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #1E293B", paddingTop: 22, fontSize: 17, color: "#A9B6CC" }}>
            <span>Personal · E-commerce · Corporate · Custom · WordPress</span>
            <span style={{ color: "#F4F7FF", fontWeight: 700 }}>FA / EN</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
