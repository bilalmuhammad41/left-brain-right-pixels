import "./Typography.css";

/** MD3 type scale variants (+ `display-xl` project extension) and their default tags. */
export const TYPOGRAPHY_VARIANTS = {
  "display-xl": "h1",
  "display-large": "h1",
  "display-medium": "h2",
  "display-small": "h2",
  "headline-large": "h2",
  "headline-medium": "h3",
  "headline-small": "h3",
  "title-large": "h3",
  "title-medium": "h4",
  "title-small": "h4",
  "label-large": "span",
  "label-medium": "span",
  "label-small": "span",
  "body-large": "p",
  "body-medium": "p",
  "body-small": "p",
};

/** Optional weight override; omit to use the variant's token weight. */
export const TYPOGRAPHY_WEIGHTS = ["regular", "medium", "bold", "black"];

/** Class string for a variant + optional weight, for components that own their own markup. */
export function typographyClass(variant, weight) {
  return `type-${variant}${weight ? ` type-weight-${weight}` : ""}`;
}

export default function Typography({
  variant = "body-medium",
  weight,
  as,
  className = "",
  children,
  ...rest
}) {
  const Tag = as ?? TYPOGRAPHY_VARIANTS[variant] ?? "p";

  return (
    <Tag className={`${typographyClass(variant, weight)} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}
