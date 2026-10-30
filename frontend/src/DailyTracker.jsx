import { useState } from "react";

const plannerSrc = new URL("./daily-activity.html", import.meta.url).href;

/**
 * DailyTracker
 *
 * The original planner is a single self-contained HTML file with inline CSS and
 * vanilla JS. Instead of rewriting that logic into React state, we embed the
 * original document inside an iframe.
 *
 * Using a Vite URL from `import.meta.url` ensures the HTML file is resolved from
 * the source tree at build time without needing to copy it into `public/`.
 */
export default function DailyTracker() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: "100vh",
        position: "relative",
      }}
    >
      {!loaded && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "sans-serif",
            color: "#718096",
          }}
        >
          Loading Daily Planner…
        </div>
      )}
      <iframe
        src={plannerSrc}
        title="Daily Planner"
        onLoad={() => setLoaded(true)}
        style={{
          width: "100%",
          height: "100vh",
          border: "none",
          display: "block",
        }}
      />
    </div>
  );
}
