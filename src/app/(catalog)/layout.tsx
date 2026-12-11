import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/layout/site-header';
import { ButtonLink } from '@/components/ui/button-link';
import { ROUTES } from '@/config/routes';

/**
 * Layout del catálogo. Grupo de rutas aparte del `(public)` por una razón técnica:
 *
 * este layout NO lee la sesión. Cualquier `cookies()` o `headers()` en el árbol
 * —incluido el layout— vuelve DINÁMICA la ruta y mataría el ISR de las páginas de
 * abajo. El header de `(public)` sí lee cookies para saber si mostrar "Ingresar" o
 * "Mi panel", así que esas páginas no pueden ser estáticas.
 *
 * Alternativa si se quisiera un header personalizado sobre una página estática:
 * activar Cache Components / PPR, que permite un shell estático con huecos
 * dinámicos. Mientras eso no esté activado, la regla práctica es simple:
 * página que debe ser estática → ningún layout del camino lee cookies.
 */
export default function CatalogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader
        actions={
          <>
            <ButtonLink href={ROUTES.home} variant="secondary">
              Inicio
            </ButtonLink>
            <ButtonLink href={ROUTES.dashboard}>Mi panel</ButtonLink>
          </>
        }
      />
      <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
    </>
  );
}
