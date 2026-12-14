export function AppMark({ size }: { size: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#1F6B5C",
        color: "#F6F3EE",
        fontSize: Math.round(size * 0.42),
        fontWeight: 600,
      }}
    >
      M
    </div>
  );
}
