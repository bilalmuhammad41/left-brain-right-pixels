"use client";

import "./TypeText.css";

/**
 * Text that types in on page enter (no translate). Driven by `animateTyping`
 * in `PageTransition/transitions.js`. Optional children render before the text.
 */
export default function TypeText({ text, as: Tag = "p", className = "", children }) {
  return (
    <Tag className={`type-text ${className}`.trim()} aria-label={text}>
      {children}
      <span aria-hidden="true">
        {text.split("").map((char, index) => (
          <span key={index} className="type-char">
            {char}
          </span>
        ))}
      </span>
    </Tag>
  );
}
