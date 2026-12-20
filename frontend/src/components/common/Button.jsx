import { theme } from "../../constants/theme";

export default function Button({ children, type = "button", variant = "primary", loading = false, className = "", ...props }) {
  const variants = {
    primary: `${theme.colors.primary} ${theme.colors.primaryHover} text-white`,
    secondary: `bg-white ${theme.colors.border} border ${theme.colors.text} hover:bg-slate-50`,
    danger: "bg-red-600 hover:bg-red-700 text-white",
  };
  return (
    <button type={type} disabled={loading || props.disabled} className={`inline-flex min-h-11 items-center justify-center px-4 py-2.5 text-sm font-semibold ${theme.radius.button} disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`} {...props}>
      {loading ? "Please wait..." : children}
    </button>
  );
}
