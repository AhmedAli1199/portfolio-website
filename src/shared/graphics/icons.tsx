import type React from "react";
import { Link } from "react-router-dom";

export const ARROW_SM = (
  <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
    <path d="M1 10L10 1M10 1H3.2M10 1V7.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ARROW_RIGHT = (
  <svg width="16" height="15" viewBox="0 0 16 15" fill="none" aria-hidden>
    <path
      d="M0.0001297 8.99993L0 3.00407e-05L2 0L2.0001 6.99993L12.1719 7.00003L8.22224 3.05027L9.63644 1.63606L16.0003 8.00003L9.63644 14.364L8.22224 12.9497L12.1719 9.00003L0.0001297 8.99993Z"
      fill="currentColor"
    />
  </svg>
);

export const SPARK = (
  <svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden>
    <path
      d="M19.36 35.41C20.31 28.63 20.79 25.25 23.02 23.02C25.25 20.78 28.63 20.31 35.41 19.36L38 19L35.41 18.64C28.63 17.69 25.25 17.21 23.02 14.98C20.79 12.75 20.31 9.36 19.36 2.59L19 0L18.64 2.59C17.69 9.36 17.21 12.75 14.98 14.98C12.75 17.21 9.36 17.69 2.59 18.64L0 19L2.59 19.36C9.36 20.31 12.75 20.79 14.98 23.02C17.21 25.25 17.69 28.63 18.64 35.41L19 38L19.36 35.41Z"
      fill="currentColor"
    />
  </svg>
);

export const PLUS = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
    <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** Template "swap text" label: [ LABEL ↗ ] */
export function Eyebrow({ label, light = false }: { label: string; light?: boolean }) {
  return (
    <span className="at-btn common-black bg-transparent mb-10 rounded-0 p-0">
      <span className={`text-uppercase ${light ? "text-white" : ""}`}>
        <span className="text-1">{label}</span>
        <span className="text-2">{label}</span>
      </span>
      <i className={light ? "text-white" : ""}>
        {ARROW_SM}
        {ARROW_SM}
      </i>
    </span>
  );
}

/** Template pill button with circle arrows on both sides. */
export function PillButton({ to, label, dark = false }: { to: string; label: string; dark?: boolean }) {
  const ext = /^(https?:|mailto:|tel:)/.test(to) || to.endsWith(".pdf");
  const cls = dark ? " bg-neutral-700" : "";
  const Comp = ({ className, children }: { className: string; children: React.ReactNode }) =>
    ext ? (
      <a className={className} href={to} target={to.startsWith("http") || to.endsWith(".pdf") ? "_blank" : undefined} rel="noopener">
        {children}
      </a>
    ) : (
      <Link className={className} to={to}>
        {children}
      </Link>
    );
  return (
    <div className="at-btn-group at-btn-group-transparent at_fade_anim" data-delay=".3" data-fade-from="bottom" data-ease="bounce">
      <Comp className={`at-btn-circle${cls}`}>{ARROW_RIGHT}</Comp>
      <Comp className={`at-btn z-index-1${cls}`}>{label}</Comp>
      <Comp className={`at-btn-circle${cls}`}>{ARROW_RIGHT}</Comp>
    </div>
  );
}
