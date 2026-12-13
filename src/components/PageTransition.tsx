import { ViewTransition, type ReactNode } from "react";

// Links marked as going forward or back slide the page that way. Every other change is instant.
const slide = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" };

// Wraps the content of a page. It has to sit in the page, not the layout: a layout stays
// mounted from one page to the next, so nothing inside it ever enters or leaves.
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={slide} exit={slide} default="none">
      {children}
    </ViewTransition>
  );
}
