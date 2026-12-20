import { useState } from "react";
import type { Messages } from "../lib/i18n/en";
import { createUuid } from "../lib/shared-kit/bot-and-behavior";
import { useEscapeKey } from "../lib/shared-kit/ux-hooks";

export function FeedbackModal({
  open,
  onClose,
  msg,
  locale,
}: {
  open: boolean;
  onClose: () => void;
  msg: Messages;
  locale: string;
}) {
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEscapeKey(open, onClose);
  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setState("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: createUuid(),
          message: message.trim(),
          email: email.trim(),
          locale,
          category: "other",
          website: "",
        }),
      });
      if (res.ok) {
        setState("done");
        setMessage("");
        setEmail("");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  return (
    <div className="rp-modal-backdrop" role="dialog" aria-modal="true" aria-label={msg.feedbackTitle} onClick={onClose}>
      <div className="rp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="rp-modal-head">
          <h2>{msg.feedbackTitle}</h2>
          <button type="button" className="rp-btn rp-btn-ghost rp-btn-sm" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {state === "done" ? (
          <div className="rp-notice rp-notice-ok">{msg.feedbackSent}</div>
        ) : (
          <form className="rp-form-grid" onSubmit={submit}>
            <div className="rp-field">
              <label htmlFor="rp-fb-msg">{msg.feedbackMessage}</label>
              <textarea
                id="rp-fb-msg"
                className="rp-textarea"
                required
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="rp-field">
              <label htmlFor="rp-fb-email">{msg.feedbackEmail}</label>
              <input
                id="rp-fb-email"
                type="email"
                className="rp-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {state === "error" && <div className="rp-notice">Unable to send right now. Please try again.</div>}
            <button type="submit" className="rp-btn rp-btn-primary" disabled={state === "sending"}>
              {msg.feedbackSend}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
