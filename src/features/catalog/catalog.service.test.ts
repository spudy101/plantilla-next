import { describe, expect, it } from 'vitest';
import { availabilityOf, featuredProducts, finalPrice, isOnSale, savings, searchProducts, sortProducts } from './catalog.service';
import type { Product } from './types';

// La lógica de negocio se testea con objetos de dominio: no hace falta API ni mocks
// de fetch. Ese es el beneficio concreto de separar acceso a datos de negocio.

const product = (overrides: Partial<Product> = {}): Product => ({
  id: '1',
  name: 'Teclado Aurora',
  description: '',
  category: 'perifericos',
  brand: 'Aurora',
  listPrice: 100,
  discountPercent: 0,
  currency: 'USD',
  rating: 4,
  stock: 10,
  imageUrl: null,
  ...overrides
});

describe('precio', () => {
  it('aplica el descuento y redondea a dos decimales', () => {
    expect(finalPrice(product({ listPrice: 129.9, discountPercent: 15 }))).toBe(110.42);
    expect(savings(product({ listPrice: 129.9, discountPercent: 15 }))).toBe(19.48);
  });

  it('sin descuento, el precio final es el de lista', () => {
    expect(finalPrice(product({ listPrice: 59.5 }))).toBe(59.5);
    expect(isOnSale(product({ discountPercent: 0.4 }))).toBe(false);
    expect(isOnSale(product({ discountPercent: 15 }))).toBe(true);
  });
});

describe('disponibilidad', () => {
  it.each([
    [0, 'out-of-stock'],
    [3, 'low-stock'],
    [5, 'low-stock'],
    [6, 'in-stock']
  ])('con stock %i es %s', (stock, expected) => {
    expect(availabilityOf(product({ stock }))).toBe(expected);
  });
});

describe('orden y búsqueda', () => {
  const agotado = product({ id: 'agotado', rating: 5, stock: 0, listPrice: 10 });
  const barato = product({ id: 'barato', rating: 3, listPrice: 20, discountPercent: 50 });
  const caro = product({ id: 'caro', rating: 4.5, listPrice: 200 });
  const todos = [agotado, barato, caro];

  it('relevancia deja lo agotado al final', () => {
    expect(sortProducts(todos, 'relevance').map(p => p.id)).toEqual(['caro', 'barato', 'agotado']);
  });

  it('ordena por precio FINAL, no por el de lista', () => {
    expect(sortProducts(todos, 'price-asc').map(p => p.id)).toEqual(['agotado', 'barato', 'caro']);
  });

  it('no muta el arreglo recibido', () => {
    sortProducts(todos, 'price-desc');
    expect(todos.map(p => p.id)).toEqual(['agotado', 'barato', 'caro']);
  });

  it('destaca solo productos comprables', () => {
    expect(featuredProducts(todos, 2).map(p => p.id)).toEqual(['caro', 'barato']);
  });

  it('busca ignorando tildes y mayúsculas, en nombre, marca y categoría', () => {
    const products = [
      product({ id: 'a', name: 'Micrófono Studio' }),
      product({ id: 'b', name: 'Monitor', category: 'monitores' })
    ];
    expect(searchProducts(products, 'microfono').map(p => p.id)).toEqual(['a']);
    expect(searchProducts(products, 'MONITORES').map(p => p.id)).toEqual(['b']);
    expect(searchProducts(products, '  ')).toHaveLength(2);
  });
});
