import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../../App';
import * as catalogo from '../../../services/catalogo';
import { MENSAJE_CANTIDAD_INVALIDA } from '../../../services/listaBorrador';
import { ListaProvider } from '../../../services/listaContext';
import { ListaPage } from '../ListaPage';

function renderLista() {
  return render(
    <ListaProvider>
      <MemoryRouter initialEntries={['/lista']}>
        <Routes>
          <Route path="/lista" element={<ListaPage />} />
          <Route path="/comparador" element={<p>Destino comparador</p>} />
        </Routes>
      </MemoryRouter>
    </ListaProvider>,
  );
}

function obtenerRegionLista() {
  return screen.getByRole('region', { name: /Tu lista/i });
}

describe('ListaPage (HU-03)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra la lista vacía y bloquea comparar explicando el motivo', async () => {
    renderLista();
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    const lista = obtenerRegionLista();
    expect(within(lista).getByText('Tu lista está vacía')).toBeInTheDocument();

    const botonComparar = within(lista).getByRole('button', {
      name: /Comparar precios/i,
    });
    expect(botonComparar).toBeDisabled();
    expect(botonComparar).toHaveAttribute(
      'aria-describedby',
      'motivo-comparar-bloqueado',
    );
    expect(
      within(lista).getByText(
        /Agrega al menos un producto a tu lista para poder comparar precios/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(lista).queryByRole('link', { name: /Comparar precios/i }),
    ).not.toBeInTheDocument();
  });

  it('agrega un producto y habilita el enlace para comparar', async () => {
    renderLista();
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Agregar Arroz (1 kg) a mi lista',
      }),
    );

    const lista = obtenerRegionLista();
    expect(within(lista).getByText('Arroz')).toBeInTheDocument();
    expect(within(lista).getByText('Marca Sol · 1 kg')).toBeInTheDocument();
    expect(
      within(lista).getByRole('textbox', { name: 'Cantidad de Arroz' }),
    ).toHaveValue('1');
    expect(
      within(lista).getByText('1 producto · 1 unidad'),
    ).toBeInTheDocument();

    const enlace = within(lista).getByRole('link', {
      name: /Comparar precios/i,
    });
    expect(enlace).toHaveAttribute('href', '/comparador');
    fireEvent.click(enlace);
    expect(screen.getByText('Destino comparador')).toBeInTheDocument();
  });

  it('acumula la cantidad cuando se agrega dos veces el mismo producto sin duplicarlo', async () => {
    renderLista();
    const agregarArroz = await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });

    fireEvent.click(agregarArroz);
    fireEvent.click(agregarArroz);

    const lista = obtenerRegionLista();
    expect(within(lista).getAllByRole('listitem')).toHaveLength(1);
    expect(
      within(lista).getByRole('textbox', { name: 'Cantidad de Arroz' }),
    ).toHaveValue('2');
    expect(
      within(lista).getByText('1 producto · 2 unidades'),
    ).toBeInTheDocument();

    const catalogoRegion = screen.getByRole('region', {
      name: /Buscar productos/i,
    });
    expect(within(catalogoRegion).getByText('En lista: 2')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Agregar Leche (1 L) a mi lista',
      }),
    );
    expect(within(lista).getAllByRole('listitem')).toHaveLength(2);
    expect(
      within(lista).getByText('2 productos · 3 unidades'),
    ).toBeInTheDocument();
  });

  it('rechaza cantidades 0, negativas, decimales y texto sin modificar el ítem', async () => {
    renderLista();
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Agregar Arroz (1 kg) a mi lista',
      }),
    );

    const lista = obtenerRegionLista();
    const input = within(lista).getByRole('textbox', {
      name: 'Cantidad de Arroz',
    });
    const guardar = within(lista).getByRole('button', {
      name: 'Guardar cantidad de Arroz',
    });

    for (const invalida of [
      '0',
      '-3',
      '1.5',
      '2,5',
      'abc',
      '',
      '   ',
      '1e2',
      '+2',
    ]) {
      fireEvent.change(input, { target: { value: invalida } });
      fireEvent.click(guardar);

      expect(within(lista).getByRole('alert')).toHaveTextContent(
        MENSAJE_CANTIDAD_INVALIDA,
      );
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveAttribute(
        'aria-describedby',
        'cantidad-item-prod-arroz-error',
      );
      expect(
        within(lista).getByText('1 producto · 1 unidad'),
      ).toBeInTheDocument();
    }
  });

  it('permite editar la cantidad con valores válidos y eliminar el producto', async () => {
    renderLista();
    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Agregar Arroz (1 kg) a mi lista',
      }),
    );

    const lista = obtenerRegionLista();
    const input = within(lista).getByRole('textbox', {
      name: 'Cantidad de Arroz',
    });
    const disminuir = within(lista).getByRole('button', {
      name: 'Disminuir cantidad de Arroz',
    });
    expect(disminuir).toBeDisabled();

    fireEvent.change(input, { target: { value: '4' } });
    fireEvent.click(
      within(lista).getByRole('button', {
        name: 'Guardar cantidad de Arroz',
      }),
    );
    expect(input).toHaveValue('4');
    expect(
      within(lista).getByText('1 producto · 4 unidades'),
    ).toBeInTheDocument();
    expect(disminuir).toBeEnabled();

    fireEvent.click(
      within(lista).getByRole('button', {
        name: 'Aumentar cantidad de Arroz',
      }),
    );
    expect(input).toHaveValue('5');

    fireEvent.click(
      within(lista).getByRole('button', {
        name: 'Disminuir cantidad de Arroz',
      }),
    );
    expect(input).toHaveValue('4');

    fireEvent.click(
      within(lista).getByRole('button', { name: 'Quitar Arroz de mi lista' }),
    );
    expect(
      within(lista).queryByRole('textbox', { name: 'Cantidad de Arroz' }),
    ).not.toBeInTheDocument();
    expect(within(lista).getByText('Tu lista está vacía')).toBeInTheDocument();
    expect(
      within(lista).getByRole('button', { name: /Comparar precios/i }),
    ).toBeDisabled();
  });

  it('filtra el catálogo por nombre o EAN', async () => {
    renderLista();
    await screen.findByRole('button', {
      name: 'Agregar Arroz (1 kg) a mi lista',
    });
    const busqueda = screen.getByRole('searchbox', {
      name: /Buscar por nombre o EAN/i,
    });

    fireEvent.change(busqueda, { target: { value: '7700000000011' } });
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: /Agregar Leche/ }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole('button', {
        name: 'Agregar Arroz (1 kg) a mi lista',
      }),
    ).toBeInTheDocument();

    fireEvent.change(busqueda, { target: { value: 'leche' } });
    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: /Agregar Arroz/ }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole('button', {
        name: 'Agregar Leche (1 L) a mi lista',
      }),
    ).toBeInTheDocument();

    fireEvent.change(busqueda, { target: { value: 'sin coincidencias' } });
    expect(
      await screen.findByText(
        /No encontramos productos para “sin coincidencias”/i,
      ),
    ).toBeInTheDocument();
  });

  it('muestra el estado de carga del catálogo', () => {
    vi.spyOn(catalogo, 'buscarProductos').mockImplementation(
      () => new Promise<never>(() => undefined),
    );
    renderLista();

    const estado = screen.getByRole('status');
    expect(estado).toHaveAttribute('aria-busy', 'true');
    expect(within(estado).getByText('Buscando productos…')).toBeInTheDocument();
  });

  it('muestra el estado de error del catálogo y permite reintentar', async () => {
    const spy = vi
      .spyOn(catalogo, 'buscarProductos')
      .mockRejectedValueOnce(new Error('red caída'));
    renderLista();

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(
      'No pudimos cargar el catálogo de productos.',
    );
    expect(
      within(alerta).getByText(/Tu lista se conserva intacta/i),
    ).toBeInTheDocument();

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
});

describe('Borrador de Mi lista en la navegación (HU-03)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/lista');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('conserva el borrador al navegar entre Mi lista, Preferencias y Comparador y tras recargar', async () => {
    const { unmount } = render(<App />);

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Agregar Arroz (1 kg) a mi lista',
      }),
    );
    expect(
      within(obtenerRegionLista()).getByRole('textbox', {
        name: 'Cantidad de Arroz',
      }),
    ).toHaveValue('1');

    fireEvent.click(screen.getByRole('link', { name: 'Preferencias' }));
    expect(
      screen.getByRole('heading', { name: 'Preferencias' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Comparador' }));
    expect(
      screen.getByRole('heading', { name: 'Comparador de precios' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Mi lista' }));
    expect(
      within(obtenerRegionLista()).getByRole('textbox', {
        name: 'Cantidad de Arroz',
      }),
    ).toHaveValue('1');

    unmount();
    render(<App />);
    expect(
      within(obtenerRegionLista()).getByRole('textbox', {
        name: 'Cantidad de Arroz',
      }),
    ).toHaveValue('1');
  });
});
