import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/layout/site-header';
import { ButtonLink } from '@/components/ui/button-link';
import { ROUTES } from '@/config/routes';
import { hasSession } from '@/features/auth/session';

/**
 * Este layout lee la cookie de sesión para decidir qué mostrar en el header, lo que
 * vuelve DINÁMICAS todas las páginas del grupo `(public)`. Es aceptable para la home,
 * pero por eso el catálogo (que debe ser estático) vive en el grupo `(catalog)`.
 */
export default async function PublicLayout({ children }: { children: ReactNode }) {
  const loggedIn = await hasSession();

  return (
    <>
      <SiteHeader
        actions={
          loggedIn ? (
            <>
              <ButtonLink href={ROUTES.catalog} variant="secondary">
                Catálogo
              </ButtonLink>
              <ButtonLink href={ROUTES.dashboard}>Ir a mi panel</ButtonLink>
            </>
          ) : (
            <>
              <ButtonLink href={ROUTES.login} variant="secondary">
                Ingresar
              </ButtonLink>
              <ButtonLink href={ROUTES.register}>Crear cuenta</ButtonLink>
            </>
          )
        }
      />
      <main>{children}</main>
    </>
  );
}
