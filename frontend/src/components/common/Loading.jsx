export default function Loading({ label = "Loading..." }) {
  return (
    <div className="flex min-h-48 items-center justify-center" role="status">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
