import "./Loader.scss";
import type { LoaderProps } from "./types";

export const Loader = ({
  label = "Загрузка…",
  variant = "page",
}: LoaderProps) => (
  <div className={`loader loader--${variant}`} role="status" aria-live="polite">
    {label}
  </div>
);
