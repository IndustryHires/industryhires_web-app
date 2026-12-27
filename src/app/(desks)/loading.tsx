export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center gap-3 p-8" role="status">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-(--ink) border-t-transparent"
      />
      Loading
    </div>
  );
}
