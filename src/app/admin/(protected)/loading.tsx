export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-80 items-center justify-center"
    >
      <div className="text-center">
        <div className="mx-auto size-9 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />

        <p className="mt-4 text-sm text-muted">
          Laddar innehåll...
        </p>
      </div>
    </div>
  );
}