"use client";
export const PrintButton = ({ children }: { children: React.ReactNode }) => (
  <button className="btn print:hidden" onClick={() => window.print()}>
    {children}
  </button>
);
