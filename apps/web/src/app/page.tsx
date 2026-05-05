import { tagline } from "@/lib/tagline";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "3rem", margin: 0, letterSpacing: "-0.03em" }}>Trustlayer</h1>
      <p style={{ marginTop: "0.75rem", maxWidth: "32rem", color: "#9aa0a6" }}>{tagline()}</p>
      <p style={{ marginTop: "2rem", fontSize: "0.85rem", color: "#5f6368" }}>
        v0 placeholder · staging
      </p>
    </main>
  );
}
