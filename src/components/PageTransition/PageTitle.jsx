"use client";

import { typographyClass } from "@/components/Typography/Typography";

/** Page heading, revealed line by line on page enter (see `animateLines`). */
export function PageTitle({
  title,
  className = "",
  noEndSpace = false,
  as: Tag = "h1",
  variant = "display-xl",
  weight = "bold",
}) {
  return (
    <Tag
      className={`page-title page-enter-lines ${typographyClass(variant, weight)} ${
        noEndSpace ? "page-title--no-end-space" : ""
      } ${className}`.trim()}
    >
      {title}
    </Tag>
  );
}

export default PageTitle;
