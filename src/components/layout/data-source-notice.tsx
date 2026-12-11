import { Badge } from '@/components/ui/badge';
import { isMocked, type DataFeature } from '@/lib/data-source';

/**
 * Aviso visible cuando una sección se está alimentando de mocks.
 *
 * Es una red de seguridad: evita el peor escenario de tener datos falsos
 * conmutables, que es mostrarlos en producción creyendo que son reales.
 */
export function DataSourceNotice({ feature }: { feature: DataFeature }) {
  if (!isMocked(feature)) {
    return null;
  }
  return (
    <Badge tone="warning" title={`La feature "${feature}" está leyendo JSON de ejemplo (DATA_SOURCE=mock)`}>
      Datos de ejemplo
    </Badge>
  );
}
