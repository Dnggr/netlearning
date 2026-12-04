const colors = ["#e8731a", "#2e9b57", "#2563c9", "#7a4b2a"];

// A one-off spray of wire-coloured packets. Put it inside a `relative` element.
export function Burst() {
  return (
    <span className="burst" aria-hidden>
      {Array.from({ length: 20 }, (_, i) => (
        <i
          key={i}
          style={{ "--angle": `${i * 18}deg`, "--reach": `${70 + (i % 4) * 28}px`, background: colors[i % 4] } as React.CSSProperties}
        />
      ))}
    </span>
  );
}
