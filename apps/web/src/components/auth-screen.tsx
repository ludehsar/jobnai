import type { ReactNode } from "react";
import { authPanel, brandCss, type Mood } from "@jobnai/core/brand";

export function AuthScreen({ mood, children }: { mood: Mood; children: ReactNode }) {
  return (
    <div className="auth">
      <style href="brand" precedence="medium">
        {brandCss}
      </style>
      <section
        className="auth-panel"
        aria-label="jobnai"
        dangerouslySetInnerHTML={{ __html: authPanel(mood) }}
      />
      <main className="auth-main">{children}</main>
    </div>
  );
}
