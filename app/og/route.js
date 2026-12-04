import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cleanCode } from "@/utils/site";

/*
  The link preview image (Open Graph), 1200×630.
  /og              → the game's card
  /og?code=XXXXXX  → an invite to that table, with the code on it
*/

const SPADE =
  "M12 2C9 6 3 9.5 3 14a4.5 4.5 0 0 0 7.6 3.2c-.3 1.9-1.1 3.3-2.6 4.8h8c-1.5-1.5-2.3-2.9-2.6-4.8A4.5 4.5 0 0 0 21 14c0-4.5-6-8-9-12z";
const HEART =
  "M12 21s-7.5-4.6-10-9.3C.4 8.6 2.1 4.5 6 4.5c2.3 0 3.6 1.3 4.5 2.6.3.4.7.4 1 0 .9-1.3 2.2-2.6 4.5-2.6 3.9 0 5.6 4.1 4 7.2C19.5 16.4 12 21 12 21z";

const Suit = ({ path, color, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d={path} fill={color} />
  </svg>
);

const Card = ({ rank, path, color, rotate, left, top }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: 200,
      height: 284,
      borderRadius: 20,
      background: "#ffffff",
      boxShadow: "0 24px 48px rgba(0,0,0,0.35)",
      transform: `rotate(${rotate}deg)`,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: 18,
    }}
  >
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 40, color }}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{rank}</div>
      <Suit path={path} color={color} size={28} />
    </div>
    <div style={{ display: "flex", justifyContent: "center" }}>
      <Suit path={path} color={color} size={96} />
    </div>
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        alignSelf: "flex-end",
        width: 40,
        color,
        transform: "rotate(180deg)",
      }}
    >
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{rank}</div>
      <Suit path={path} color={color} size={28} />
    </div>
  </div>
);

const asset = (...p) => readFile(join(process.cwd(), ...p));

export async function GET(request) {
  const code = cleanCode(new URL(request.url).searchParams.get("code"));
  const [medium, extraBold, logoSvg] = await Promise.all([
    asset("assets/og/Geist-500.ttf"),
    asset("assets/og/Geist-800.ttf"),
    asset("public/Presidents.svg"),
  ]);
  // The logo is black; the image is dark, so draw it white.
  const logo = `data:image/svg+xml;base64,${Buffer.from(
    logoSvg.toString().replace('fill="black"', 'fill="white"')
  ).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          fontFamily: "Geist",
          color: "#ecfdf5",
          background: "radial-gradient(ellipse at 70% 45%, #23824f 0%, #145c37 45%, #0a3320 100%)",
        }}
      >
        {/* The table's rim */}
        <div
          style={{
            position: "absolute",
            left: 24,
            top: 24,
            right: 24,
            bottom: 24,
            borderRadius: 36,
            border: "2px solid rgba(236,253,245,0.14)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", padding: "76px 0 70px 80px", width: 700 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by the image generator, not the browser */}
          <img src={logo} width={330} height={53} alt="" />

          {code ? (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 64 }}>
              <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>
                You&apos;re invited
              </div>
              <div style={{ fontSize: 30, fontWeight: 500, color: "rgba(236,253,245,0.75)", marginTop: 14 }}>
                Tap to take your seat at table
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 30 }}>
                {code.split("").map((ch, i) => (
                  <div
                    key={i}
                    style={{
                      width: 72,
                      height: 90,
                      borderRadius: 16,
                      background: "#ffffff",
                      color: "#0a3320",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 56,
                      fontWeight: 800,
                      boxShadow: "0 10px 24px rgba(0,0,0,0.3)",
                    }}
                  >
                    {ch}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 72 }}>
              <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>
                Go out first.
              </div>
              <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, color: "#facc15" }}>
                Become President.
              </div>
              <div style={{ fontSize: 30, fontWeight: 500, color: "rgba(236,253,245,0.75)", marginTop: 22 }}>
                2 to 8 players. Friends or bots.
              </div>
            </div>
          )}
        </div>

        <Card rank="K" path={HEART} color="#dc2626" rotate={-16} left={760} top={190} />
        <Card rank="A" path={SPADE} color="#111827" rotate={-2} left={860} top={150} />
        <Card rank="2" path={HEART} color="#dc2626" rotate={13} left={955} top={175} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: medium, weight: 500, style: "normal" },
        { name: "Geist", data: extraBold, weight: 800, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, immutable" },
    }
  );
}
