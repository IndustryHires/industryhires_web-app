export default function GlobalLoading() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center p-8"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="flex items-center gap-3 text-sm text-muted-fg">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent"
        />
        Loading…
      </div>
    </div>
  );
}
