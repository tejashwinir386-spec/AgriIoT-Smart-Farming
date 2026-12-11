import { Leaf, Sprout } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-layout">
      <aside className="auth-story-panel">
        <Logo variant="light" />
        <div className="auth-story-copy">
          <span className="auth-story-eyebrow"><span className="workspace-live-dot" /> SMART AGRICULTURE</span>
          <h1>Grow with a clearer view of your farm.</h1>
          <p>
            Bring field observations, connected sensors, and farm decisions into one thoughtful workspace.
          </p>
        </div>
        <div className="auth-botanical-mark" aria-hidden="true">
          <div className="auth-botanical-ring" />
          <Sprout size={110} strokeWidth={0.8} />
          <Leaf className="auth-botanical-leaf" size={58} strokeWidth={1} />
        </div>
        <p className="auth-story-footnote">AGRI IoT <span>·</span> INTELLIGENCE FOR THE FIELD</p>
      </aside>
      <section className="auth-form-panel">{children}</section>
    </main>
  );
}
