/** A small record, turning. Shown only while a page's code loads. */
export default function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <span
          aria-hidden="true"
          className="h-14 w-14 rounded-full motion-safe:animate-[spin_1.8s_linear_infinite]"
          style={{
            background:
              "radial-gradient(circle, #f1e8d0 0 6%, #1c3459 7% 34%, #141414 35% 100%)",
            boxShadow: "0 0 0 1px var(--sa-edge)",
          }}
        />
        <p className="text-sm text-muted">Loading</p>
      </div>
    </div>
  );
}
