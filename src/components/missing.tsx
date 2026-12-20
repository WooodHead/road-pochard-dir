import { Link } from "@tanstack/react-router";
import type { Messages } from "../lib/i18n/en";

export function MissingPage({ msg }: { msg?: Messages }) {
  return (
    <section className="rp-section">
      <div className="rp-wrap" style={{ maxWidth: 640, paddingTop: 48, paddingBottom: 64 }}>
        <div className="rp-mark" style={{ width: 40, height: 40, marginBottom: 20 }}>RP</div>
        <h1>{msg?.notFoundTitle ?? "Page not found"}</h1>
        <p className="rp-lead" style={{ margin: "14px 0 24px" }}>
          {msg?.notFoundBody ?? "That route does not exist on RoadPochard. Return to the directory to compare feedback board and roadmap pricing."}
        </p>
        <Link to="/" className="rp-btn rp-btn-primary">
          {msg?.notFoundCta ?? "Return to directory"}
        </Link>
      </div>
    </section>
  );
}
