import type { ReactNode } from "react";

interface KineticTextProps {
  children: ReactNode;
}

export function KineticText({ children }: KineticTextProps) {
  return (
    <span className="hover-roll-mask">
      <span className="hover-roll-text">{children}</span>
      <span className="hover-roll-clone" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
