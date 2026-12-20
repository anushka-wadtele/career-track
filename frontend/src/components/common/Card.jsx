import { theme } from "../../constants/theme";

export default function Card({ children, className = "" }) {
  return <div className={`${theme.colors.surface} ${theme.radius.card} border ${theme.colors.border} p-5 shadow-sm ${className}`}>{children}</div>;
}
