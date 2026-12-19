import Typography from "@/components/Typography/Typography";
import "./Chip.css";

/** Outlined pill label (e.g. category tags). */
export default function Chip({ children, className = "", ...rest }) {
  return (
    <Typography
      variant="label-small"
      as="span"
      className={`chip ${className}`.trim()}
      {...rest}
    >
      <span className="chip-label">{children}</span>
    </Typography>
  );
}
