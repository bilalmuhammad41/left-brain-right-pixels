"use client";

import TransitionLink from "@/components/PageTransition/TransitionLink";
import "./Button.css";

/**
 * Pill button with liquid fill + rolling label on hover.
 * `color` drives text, border and fill (any CSS color / var). `hoverColor` is the label colour on fill.
 */
export default function Button({
  href,
  children,
  color = "var(--primary)",
  hoverColor = "var(--dark-color)",
  className = "",
  type = "button",
  onClick,
  external = false,
  icon = false,
  ...props
}) {
  const style = { "--btn-color": color, "--btn-hover-color": hoverColor };
  const classes = `btn-pill ${icon ? "btn-icon" : "type-title-medium"} ${className}`.trim();

  const label = (
    <span className="roll">
      <span className="roll-track">
        <span className="roll-text">{children}</span>
        <span className="roll-text" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );

  if (!href) {
    return (
      <button type={type} className={classes} style={style} onClick={onClick} {...props}>
        {label}
      </button>
    );
  }

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        style={style}
        onClick={onClick}
        {...props}
      >
        {label}
      </a>
    );
  }

  return (
    <TransitionLink href={href} className={classes} style={style} onClick={onClick} {...props}>
      {label}
    </TransitionLink>
  );
}
