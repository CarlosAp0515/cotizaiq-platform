import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as catalogo from '../../../services/catalogo';
import type { ListaItem } from '../../../services/contracts';
import { BuscadorProductos } from '../BuscadorProductos';

function renderBuscador(itemsEnLista?: ListaItem[]) {
  const onSeleccionar = vi.fn();
  render(
    <BuscadorProductos
      itemsEnLista={itemsEnLista}
      onSeleccionar={onSeleccionar}
    />,
  );
  return { onSeleccionar };
}

function tarjetaDeProducto(nombre: string): HTMLElement {
  const encabezado = screen.getByRole('heading', { name: nombre });
  const tarjeta = encabezado.closest('li');
  if (!tarjeta) throw new Error(`No se encontró la tarjeta de ${nombre}`);
  return tarjeta;
}

describe('BuscadorProductos (HU-02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra marca, presentación, unidad y EAN de los productos activos', async () => {
    renderBuscador();
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    expect(screen.getByText('5 resultados activos')).toBeInTheDocument();

    const tarjetaArroz = tarjetaDeProducto('Arroz');
    expect(within(tarjetaArroz).getByText('Marca Sol')).toBeInTheDocument();
    expect(within(tarjetaArroz).getByText('1 kg')).toBeInTheDocument();
    expect(
      within(tarjetaArroz).getByText('Kilogramo (KG)'),
    ).toBeInTheDocument();
    expect(within(tarjetaArroz).getByText('7700000000011')).toBeInTheDocument();

    const tarjetaHuevos = tarjetaDeProducto('Huevos AA');
    expect(within(tarjetaHuevos).getByText('Granja Real')).toBeInTheDocument();
    expect(within(tarjetaHuevos).getByText('30 unidades')).toBeInTheDocument();
    expect(
      within(tarjetaHuevos).getByText('Unidad (UNIDAD)'),
    ).toBeInTheDocument();
  });

  it('busca por nombre sin distinguir mayúsculas y muestra solo coincidencias', async () => {
    renderBuscador();
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    const busqueda = screen.getByRole('searchbox', {
      name: /Buscar por nombre o EAN/i,
    });
    fireEvent.change(busqueda, { target: { value: 'LECHE' } });

    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: /Agregar Arroz/ }),
      ).not.toBeInTheDocument(),
    );
    const botonLeche = screen.getByRole('button', {
      name: 'Agregar Leche (1 L) a mi lista',
    });
    expect(botonLeche).toBeInTheDocument();
    expect(screen.getByText('1 resultado activo')).toBeInTheDocument();

    const tarjetaLeche = tarjetaDeProducto('Leche');
    expect(within(tarjetaLeche).getByText('Marca Luna')).toBeInTheDocument();
    expect(within(tarjetaLeche).getByText('1 L')).toBeInTheDocument();
    expect(within(tarjetaLeche).getByText('Litro (L)')).toBeInTheDocument();
  });

  it('busca por EAN y muestra la presentación exacta', async () => {
    renderBuscador();
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    fireEvent.change(
      screen.getByRole('searchbox', { name: /Buscar por nombre o EAN/i }),
      { target: { value: '7700000000059' } },
    );

    expect(
      await screen.findByRole('button', {
        name: 'Agregar Huevos AA (30 unidades) a mi lista',
      }),
    ).toBeInTheDocument();

    const tarjetaHuevos = tarjetaDeProducto('Huevos AA');
    expect(
      within(tarjetaHuevos).getByText('Unidad (UNIDAD)'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Arroz' }),
    ).not.toBeInTheDocument();
  });

  it('no ofrece sustitutos cuando no hay resultados', async () => {
    renderBuscador();
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    fireEvent.change(
      screen.getByRole('searchbox', { name: /Buscar por nombre o EAN/i }),
      { target: { value: 'arroz diana' } },
    );

    expect(await screen.findByText('Sin resultados')).toBeInTheDocument();
    expect(
      screen.getByText(/No encontramos productos para “arroz diana”/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no haremos sustituciones automáticas/i),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole('button', { name: /^Agregar / })).toHaveLength(
      0,
    );
  });

  it('entrega a Mi lista el producto exacto seleccionado', async () => {
    const onSeleccionar = vi.fn();
    render(<BuscadorProductos onSeleccionar={onSeleccionar} />);

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Agregar Azúcar (1 kg) a mi lista',
      }),
    );

    expect(onSeleccionar).toHaveBeenCalledTimes(1);
    expect(onSeleccionar).toHaveBeenCalledWith({
      id: 'prod-azucar',
      ean: '7700000000042',
      nombre: 'Azúcar',
      marca: 'Marca Dulce',
      presentacion: '1 kg',
      unidad: 'KG',
      activo: true,
    });
  });

  it('muestra En lista: N solo en los productos ya seleccionados', async () => {
    const arrozEnLista: ListaItem = {
      id: 'item-prod-arroz',
      productoId: 'prod-arroz',
      producto: {
        id: 'prod-arroz',
        ean: '7700000000011',
        nombre: 'Arroz',
        marca: 'Marca Sol',
        presentacion: '1 kg',
        unidad: 'KG',
        activo: true,
      },
      cantidad: 3,
    };

    render(
      <BuscadorProductos
        itemsEnLista={[arrozEnLista]}
        onSeleccionar={vi.fn()}
      />,
    );
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    expect(
      within(tarjetaDeProducto('Arroz')).getByText('En lista: 3'),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/En lista:/)).toHaveLength(1);
  });

  it('muestra el estado de carga', () => {
    vi.spyOn(catalogo, 'buscarProductos').mockImplementation(
      () => new Promise<never>(() => undefined),
    );
    render(<BuscadorProductos onSeleccionar={vi.fn()} />);

    const estado = screen.getByRole('status');
    expect(estado).toHaveAttribute('aria-busy', 'true');
    expect(within(estado).getByText('Buscando productos…')).toBeInTheDocument();
  });

  it('muestra el estado de error y permite reintentar', async () => {
    const spy = vi
      .spyOn(catalogo, 'buscarProductos')
      .mockRejectedValueOnce(new Error('red caída'));
    render(<BuscadorProductos onSeleccionar={vi.fn()} />);

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(
      'No pudimos cargar el catálogo de productos.',
    );

    spy.mockRestore();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('button', {
        name: 'Agregar Arroz (1 kg) a mi lista',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/No pudimos cargar el catálogo/i),
    ).not.toBeInTheDocument();
  });

  it('muestra el estado vacío cuando el catálogo no tiene productos activos', async () => {
    vi.spyOn(catalogo, 'buscarProductos').mockResolvedValue({
      items: [],
      total: 0,
    });
    render(<BuscadorProductos onSeleccionar={vi.fn()} />);

    expect(
      await screen.findByText('No hay productos activos en el catálogo.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('list', { name: 'Productos del catálogo' }),
    ).not.toBeInTheDocument();
  });
});
