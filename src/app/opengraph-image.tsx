import { ImageResponse } from "next/og";

export const alt = "Momon — acompanhe o que é seu, com calma.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F4F1EB",
          color: "#1C1917",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#1F6B5C" }}>
          Momon
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 68,
            lineHeight: 1.1,
            maxWidth: 860,
          }}
        >
          Acompanhe o que é seu, com calma.
        </div>
      </div>
    ),
    { ...size },
  );
}
