import { theme } from "../../constants/theme";

export default function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className={`mb-1.5 block text-sm font-medium ${theme.colors.text}`}>{label}</span>}
      <input className={`w-full border px-3.5 py-3 text-sm outline-none transition ${theme.radius.input} ${theme.colors.text} ${error ? "border-red-400" : theme.colors.border} focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${className}`} {...props} />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
