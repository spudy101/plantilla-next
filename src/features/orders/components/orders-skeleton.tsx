/** Esqueleto que se muestra mientras el servidor espera los pedidos (Suspense). */
export function OrdersSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-busy="true" aria-label="Cargando pedidos">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-muted h-24 rounded-2xl" />
        <div className="bg-muted h-24 rounded-2xl" />
        <div className="bg-muted h-24 rounded-2xl" />
      </div>
      <div className="bg-muted h-64 rounded-2xl" />
    </div>
  );
}
