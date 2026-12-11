import { ButtonLink } from '@/components/ui/button-link';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/config/routes';

const features = [
  { title: 'Sesión segura', text: 'Tokens en cookies httpOnly: el navegador nunca los ve.' },
  { title: 'Rutas protegidas', text: 'proxy.ts refresca la sesión y protege el panel antes de renderizar.' },
  { title: 'Datos conmutables', text: 'Cada feature lee de la API real o de un JSON mock según el entorno.' }
];

const examples = [
  {
    title: 'Catálogo (ISR)',
    text: 'Página estática regenerada cada 5 minutos, con datos de una API pública. Buscador en el cliente.',
    href: ROUTES.catalog,
    cta: 'Ver catálogo'
  },
  {
    title: 'Mis pedidos (SSR)',
    text: 'Renderizada en cada request con la sesión del usuario, contra una API privada. Llega en streaming.',
    href: ROUTES.orders,
    cta: 'Ver pedidos'
  }
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <section className="mx-auto max-w-2xl text-center">
        <h1 className="text-ink text-4xl font-bold tracking-tight sm:text-5xl">Tu producto empieza aquí</h1>
        <p className="text-ink-soft mt-4 text-lg">
          Base en Next.js conectada a la plantilla de microservicios: registro, login y panel privado listos.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={ROUTES.register}>Crear cuenta</ButtonLink>
          <ButtonLink href={ROUTES.catalog} variant="secondary">
            Ver catálogo
          </ButtonLink>
        </div>
      </section>

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        {features.map(f => (
          <Card key={f.title}>
            <h2 className="text-ink font-semibold">{f.title}</h2>
            <p className="text-ink-soft mt-2 text-sm">{f.text}</p>
          </Card>
        ))}
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {examples.map(example => (
          <Card key={example.title} className="flex flex-col gap-3">
            <h2 className="text-ink text-lg font-semibold">{example.title}</h2>
            <p className="text-ink-soft text-sm">{example.text}</p>
            <ButtonLink href={example.href} variant="secondary" className="mt-auto self-start">
              {example.cta}
            </ButtonLink>
          </Card>
        ))}
      </section>
    </div>
  );
}
