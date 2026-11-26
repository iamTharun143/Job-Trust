export default function Loading() {
  return (
    <div className="container-page page-shell" role="status" aria-label="Loading page">
      <div className="h-10 w-52 animate-pulse rounded-lg bg-muted" />
      <div className="mt-4 h-5 w-full max-w-md animate-pulse rounded-lg bg-muted" />
      <div className="panel mt-8 min-h-56 animate-pulse" />
    </div>
  )
}
