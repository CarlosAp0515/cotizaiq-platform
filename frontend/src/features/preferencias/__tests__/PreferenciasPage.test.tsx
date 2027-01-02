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
import type {
  ListaItem,
  PreferenciasComparacion,
} from '../../../services/contracts';
import { LISTA_BORRADOR_STORAGE_KEY } from '../../../services/listaBorrador';
import { ListaProvider } from '../../../services/listaContext';
import {
  MENSAJE_COSTO_INVALIDO,
  MENSAJE_COSTO_NEGATIVO,
  MENSAJE_COSTO_VACIO,
  MENSAJE_SUCURSALES_REQUERIDAS,
  PREFERENCIAS_STORAGE_KEY,
} from '../../../services/preferencias';
import { PreferenciasProvider } from '../../../services/preferenciasContext';
import * as sucursales from '../../../services/sucursales';
import { formatCOP } from '../../../utils/format';
import { PreferenciasPage } from '../PreferenciasPage';

const ITEMS_LISTA: ListaItem[] = [
  {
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
    cantidad: 2,
  },
  {
    id: 'item-prod-leche',
    productoId: 'prod-leche',
    producto: {
      id: 'prod-leche',
      ean: '7700000000035',
      nombre: 'Leche',
      marca: 'Marca Luna',
      presentacion: '1 L',
      unidad: 'L',
      activo: true,
    },
    cantidad: 1,
  },
];

function renderPreferencias() {
  return render(
    <ListaProvider>
      <PreferenciasProvider>
        <MemoryRouter initialEntries={['/preferencias']}>
          <Routes>
            <Route path="/preferencias" element={<PreferenciasPage />} />
            <Route path="/lista" element={<p>Destino Mi lista</p>} />
            <Route path="/comparador" element={<p>Destino Comparador</p>} />
          </Routes>
        </MemoryRouter>
      </PreferenciasProvider>
    </ListaProvider>,
  );
}

function sembrarLista(items: ListaItem[]) {
  window.localStorage.setItem(
    LISTA_BORRADOR_STORAGE_KEY,
    JSON.stringify(items),
  );
}

function leerPreferenciasGuardadas(): PreferenciasComparacion | null {
  const crudo = window.localStorage.getItem(PREFERENCIAS_STORAGE_KEY);
  return crudo ? (JSON.parse(crudo) as PreferenciasComparacion) : null;
}

function obtenerResumen() {
  return screen.getByRole('complementary', {
    name: 'Tu próxima comparación',
  });
}

function obtenerCheckbox(nombre: RegExp) {
  return screen.getByRole('checkbox', { name: nombre });
}

function campoPrimera() {
  return screen.getByRole('textbox', {
    name: /Costo de primera salida/i,
  });
}

function campoAdicional() {
  return screen.getByRole('textbox', {
    name: /Costo de visita adicional/i,
  });
}

function botonGuardar() {
  return screen.getByRole('button', { name: 'Guardar preferencias' });
}

describe('PreferenciasPage (HU-05)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra el estado de carga de sucursales', () => {
    vi.spyOn(sucursales, 'listarSucursales').mockImplementation(
      () => new Promise<never>(() => undefined),
    );
    renderPreferencias();

    const estado = screen.getByRole('status');
    expect(estado).toHaveAttribute('aria-busy', 'true');
    expect(
      within(estado).getByText('Cargando sucursales…'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('muestra el error de sucursales y permite reintentar', async () => {
    const spy = vi
      .spyOn(sucursales, 'listarSucursales')
      .mockRejectedValueOnce(new Error('red caída'));
    renderPreferencias();

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No pudimos cargar las sucursales.');
    expect(
      within(alerta).getByText(/Tus preferencias guardadas siguen intactas/i),
    ).toBeInTheDocument();

    spy.mockRestore();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('checkbox', { name: /Tienda A/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/No pudimos cargar las sucursales/i),
    ).not.toBeInTheDocument();
  });

  it('muestra el estado vacío cuando no hay sucursales activas', async () => {
    vi.spyOn(sucursales, 'listarSucursales').mockResolvedValue({ items: [] });
    renderPreferencias();

    expect(
      await screen.findByText('No hay sucursales activas configuradas.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Sucursales de ejemplo del seed HT-05/i),
    ).toBeInTheDocument();
  });

  it('muestra las sucursales activas con cadena, dirección y ciudad, y avisa que son seed de ejemplo', async () => {
    renderPreferencias();

    const lista = await screen.findByRole('list', {
      name: 'Sucursales activas',
    });
    const opciones = within(lista).getAllByRole('listitem');
    expect(opciones).toHaveLength(3);

    expect(opciones[0]).toHaveTextContent('Tienda A');
    expect(opciones[0]).toHaveTextContent('Cadena A');
    expect(opciones[0]).toHaveTextContent('Dirección de ejemplo (fixture)');
    expect(opciones[0]).toHaveTextContent('Barranquilla');
    expect(opciones[1]).toHaveTextContent('Tienda B');
    expect(opciones[1]).toHaveTextContent('Cadena B');
    expect(opciones[2]).toHaveTextContent('Tienda C');
    expect(opciones[2]).toHaveTextContent('Cadena C');

    expect(
      screen.getByText(/Sucursales de ejemplo del seed HT-05/i),
    ).toBeInTheDocument();
    expect(screen.getByText('2/2 seleccionadas')).toBeInTheDocument();
    expect(obtenerCheckbox(/Tienda A/)).toBeChecked();
    expect(obtenerCheckbox(/Tienda B/)).toBeChecked();
    expect(obtenerCheckbox(/Tienda C/)).not.toBeChecked();
    expect(obtenerCheckbox(/Tienda C/)).toBeDisabled();
    expect(
      screen.getByText(/Llegaste al máximo de 2 tiendas/i),
    ).toBeInTheDocument();
  });

  it('permite elegir como máximo 2 sucursales', async () => {
    renderPreferencias();
    const a = await screen.findByRole('checkbox', { name: /Tienda A/ });
    const c = obtenerCheckbox(/Tienda C/);

    expect(c).toBeDisabled();
    fireEvent.click(c);
    expect(c).not.toBeChecked();

    fireEvent.click(a);
    expect(a).not.toBeChecked();
    expect(c).toBeEnabled();
    expect(screen.getByText('1/2 seleccionadas')).toBeInTheDocument();

    fireEvent.click(c);
    expect(c).toBeChecked();
    expect(obtenerCheckbox(/Tienda B/)).toBeChecked();
    expect(a).toBeDisabled();
    expect(screen.getByText('2/2 seleccionadas')).toBeInTheDocument();
    expect(
      screen
        .getAllByRole<HTMLInputElement>('checkbox')
        .filter((checkbox) => checkbox.checked),
    ).toHaveLength(2);

    fireEvent.click(a);
    expect(a).not.toBeChecked();
    expect(screen.getByText('2/2 seleccionadas')).toBeInTheDocument();
  });

  it('deshabilita y no valida el costo adicional con 1 visita, y lo guarda en 0', async () => {
    renderPreferencias();
    await screen.findByRole('checkbox', { name: /Tienda A/ });

    expect(campoAdicional()).toBeEnabled();
    fireEvent.change(campoPrimera(), { target: { value: '5000' } });
    fireEvent.change(campoAdicional(), { target: { value: 'no aplica' } });
    fireEvent.click(screen.getByRole('radio', { name: /^1 visita/ }));

    expect(campoAdicional()).toBeDisabled();
    expect(campoAdicional()).toHaveValue('no aplica');
    expect(
      screen.getByText(/No aplica: se desactiva con 1 visita/i),
    ).toBeInTheDocument();

    fireEvent.click(botonGuardar());

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(leerPreferenciasGuardadas()).toEqual({
      sucursalIds: ['sucursal-a', 'sucursal-b'],
      maxVisitas: 1,
      costoPrimeraSalidaCop: 5000,
      costoVisitaAdicionalCop: 0,
    });
    expect(campoAdicional()).toHaveValue('0');

    const resumen = obtenerResumen();
    expect(within(resumen).getByText('1 visita')).toBeInTheDocument();
    expect(within(resumen).getByText('No aplica')).toBeInTheDocument();
  });

  it('deshabilita el costo adicional cuando solo hay una sucursal seleccionada', async () => {
    renderPreferencias();
    const b = await screen.findByRole('checkbox', { name: /Tienda B/ });

    expect(campoAdicional()).toBeEnabled();
    fireEvent.click(b);

    expect(campoAdicional()).toBeDisabled();
    expect(
      screen.getByText(
        /No aplica: se desactiva con 1 visita o con una sola tienda/i,
      ),
    ).toBeInTheDocument();

    fireEvent.click(botonGuardar());

    expect(leerPreferenciasGuardadas()).toEqual({
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    });
    const resumen = obtenerResumen();
    expect(
      within(resumen).getByText('Tienda A (Cadena A)'),
    ).toBeInTheDocument();
    expect(within(resumen).getByText('No aplica')).toBeInTheDocument();
  });

  it.each([
    ['', MENSAJE_COSTO_VACIO],
    ['   ', MENSAJE_COSTO_VACIO],
    ['-500', MENSAJE_COSTO_NEGATIVO],
    ['1500.5', MENSAJE_COSTO_INVALIDO],
    ['1500,5', MENSAJE_COSTO_INVALIDO],
    ['abc', MENSAJE_COSTO_INVALIDO],
    ['1e3', MENSAJE_COSTO_INVALIDO],
    ['5000 pesos', MENSAJE_COSTO_INVALIDO],
  ])(
    'rechaza el costo de primera salida inválido %j sin guardar',
    async (invalido, mensaje) => {
      renderPreferencias();
      await screen.findByRole('checkbox', { name: /Tienda A/ });

      fireEvent.change(campoPrimera(), { target: { value: invalido } });
      fireEvent.click(botonGuardar());

      expect(screen.getByRole('alert')).toHaveTextContent(mensaje);
      expect(campoPrimera()).toHaveAttribute('aria-invalid', 'true');
      expect(campoPrimera()).toHaveAttribute(
        'aria-describedby',
        'pref-costo-primera-error',
      );
      expect(leerPreferenciasGuardadas()).toBeNull();
      expect(
        within(obtenerResumen()).getByText(formatCOP(0)),
      ).toBeInTheDocument();
    },
  );

  it('valida el costo de visita adicional cuando aplica y no guarda con error', async () => {
    renderPreferencias();
    await screen.findByRole('checkbox', { name: /Tienda A/ });

    fireEvent.change(campoPrimera(), { target: { value: '0' } });
    fireEvent.change(campoAdicional(), { target: { value: '12,5' } });
    fireEvent.click(botonGuardar());

    expect(screen.getByRole('alert')).toHaveTextContent(MENSAJE_COSTO_INVALIDO);
    expect(campoAdicional()).toHaveAttribute('aria-invalid', 'true');
    expect(campoAdicional()).toHaveAttribute(
      'aria-describedby',
      'pref-costo-adicional-error',
    );
    expect(leerPreferenciasGuardadas()).toBeNull();

    fireEvent.change(campoAdicional(), { target: { value: '-1' } });
    fireEvent.click(botonGuardar());
    expect(screen.getByRole('alert')).toHaveTextContent(MENSAJE_COSTO_NEGATIVO);
    expect(leerPreferenciasGuardadas()).toBeNull();

    fireEvent.change(campoAdicional(), { target: { value: '' } });
    fireEvent.click(botonGuardar());
    expect(screen.getByRole('alert')).toHaveTextContent(MENSAJE_COSTO_VACIO);
    expect(leerPreferenciasGuardadas()).toBeNull();
  });

  it('no permite guardar sin sucursales seleccionadas', async () => {
    renderPreferencias();
    const a = await screen.findByRole('checkbox', { name: /Tienda A/ });
    const b = obtenerCheckbox(/Tienda B/);

    fireEvent.click(a);
    fireEvent.click(b);
    expect(screen.getByText('0/2 seleccionadas')).toBeInTheDocument();
    expect(obtenerCheckbox(/Tienda C/)).toBeEnabled();

    fireEvent.click(botonGuardar());

    expect(screen.getByRole('alert')).toHaveTextContent(
      MENSAJE_SUCURSALES_REQUERIDAS,
    );
    expect(leerPreferenciasGuardadas()).toBeNull();

    fireEvent.click(a);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('guarda las preferencias válidas, actualiza el resumen y avisa cambios sin guardar', async () => {
    renderPreferencias();
    await screen.findByRole('checkbox', { name: /Tienda A/ });

    expect(
      screen.getByText('Preferencias aplicadas a tu próxima comparación.'),
    ).toBeInTheDocument();

    fireEvent.change(campoPrimera(), { target: { value: '4500' } });
    fireEvent.change(campoAdicional(), { target: { value: '1200' } });
    expect(
      screen.getByText('Tienes cambios sin guardar en el formulario.'),
    ).toBeInTheDocument();

    fireEvent.click(botonGuardar());

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(leerPreferenciasGuardadas()).toEqual({
      sucursalIds: ['sucursal-a', 'sucursal-b'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 1200,
    });
    expect(
      screen.getByText('Preferencias aplicadas a tu próxima comparación.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Preferencias guardadas para tu próxima comparación.'),
    ).toBeInTheDocument();

    const resumen = obtenerResumen();
    expect(
      within(resumen).getByText('Tienda A (Cadena A)'),
    ).toBeInTheDocument();
    expect(
      within(resumen).getByText('Tienda B (Cadena B)'),
    ).toBeInTheDocument();
    expect(within(resumen).getByText('2 visitas')).toBeInTheDocument();
    expect(within(resumen).getByText(formatCOP(4500))).toBeInTheDocument();
    expect(within(resumen).getByText(formatCOP(1200))).toBeInTheDocument();
  });

  it('mantiene las preferencias en memoria y avisa si el dispositivo no permite almacenarlas', async () => {
    renderPreferencias();
    await screen.findByRole('checkbox', { name: /Tienda A/ });
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('cuota excedida');
    });

    fireEvent.change(campoPrimera(), { target: { value: '3000' } });
    fireEvent.click(botonGuardar());

    expect(
      screen.getByText(/Guardadas solo para esta sesión/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /el dispositivo no permitió guardarlas de forma permanente/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(obtenerResumen()).getByText(formatCOP(3000)),
    ).toBeInTheDocument();
  });

  it('resume la lista vacía y bloquea comparar explicando el motivo', async () => {
    renderPreferencias();
    await screen.findByRole('checkbox', { name: /Tienda A/ });

    const resumen = obtenerResumen();
    expect(
      within(resumen).getByText(/Tu lista está vacía/i),
    ).toBeInTheDocument();
    expect(
      within(resumen).getByText(
        /Al comparar se enviarán tu lista \(0 productos\)/,
      ),
    ).toBeInTheDocument();
    const enlaceLista = within(resumen).getByRole('link', {
      name: /Ir a Mi lista/i,
    });
    expect(enlaceLista).toHaveAttribute('href', '/lista');

    const botonComparar = within(resumen).getByRole('button', {
      name: /Comparar precios/i,
    });
    expect(botonComparar).toBeDisabled();
    expect(botonComparar).toHaveAttribute(
      'aria-describedby',
      'motivo-comparar-pref',
    );
    expect(
      within(resumen).getByText(
        /Agrega al menos un producto a tu lista para poder comparar precios/i,
      ),
    ).toBeInTheDocument();
    expect(
      within(resumen).queryByRole('link', { name: /Comparar precios/i }),
    ).not.toBeInTheDocument();
  });

  it('muestra la lista de HU-03 en el resumen y habilita el enlace al comparador', async () => {
    sembrarLista(ITEMS_LISTA);
    renderPreferencias();
    await screen.findByRole('checkbox', { name: /Tienda A/ });

    const resumen = obtenerResumen();
    const lista = within(resumen).getByRole('list', {
      name: 'Productos de tu lista',
    });
    const productos = within(lista).getAllByRole('listitem');
    expect(productos).toHaveLength(2);
    expect(productos[0]).toHaveTextContent('Arroz');
    expect(productos[0]).toHaveTextContent('· 1 kg');
    expect(productos[0]).toHaveTextContent('×2');
    expect(productos[1]).toHaveTextContent('Leche');
    expect(productos[1]).toHaveTextContent('×1');
    expect(
      within(resumen).getByText('2 productos · 3 unidades'),
    ).toBeInTheDocument();
    expect(
      within(resumen).getByText(
        /Al comparar se enviarán tu lista \(2 productos\)/,
      ),
    ).toBeInTheDocument();
    expect(
      within(resumen).getByText(
        /Aquí no calculamos el resultado de la compra/i,
      ),
    ).toBeInTheDocument();

    const enlace = within(resumen).getByRole('link', {
      name: /Comparar precios/i,
    });
    expect(enlace).toHaveAttribute('href', '/comparador');
    expect(
      within(resumen).queryByRole('button', { name: /Comparar precios/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(enlace);
    expect(screen.getByText('Destino Comparador')).toBeInTheDocument();
  });
});

describe('Preferencias en la navegación (HU-05)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/preferencias');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('conserva las preferencias al navegar entre secciones y tras recargar', async () => {
    sembrarLista(ITEMS_LISTA);
    const { unmount } = render(<App />);
    const checkboxA = await screen.findByRole('checkbox', {
      name: /Tienda A/,
    });

    fireEvent.click(checkboxA);
    fireEvent.click(screen.getByRole('checkbox', { name: /Tienda C/ }));
    fireEvent.change(campoPrimera(), { target: { value: '4500' } });
    fireEvent.change(campoAdicional(), { target: { value: '1200' } });
    fireEvent.click(botonGuardar());

    expect(leerPreferenciasGuardadas()).toEqual({
      sucursalIds: ['sucursal-b', 'sucursal-c'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 1200,
    });

    fireEvent.click(screen.getByRole('link', { name: 'Comparador' }));
    expect(
      screen.getByRole('heading', { name: 'Comparador de precios' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Preferencias' }));
    expect(
      screen.getByRole('heading', { name: 'Preferencias' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(obtenerCheckbox(/Tienda A/)).toBeInTheDocument(),
    );
    expect(obtenerCheckbox(/Tienda B/)).toBeChecked();
    expect(obtenerCheckbox(/Tienda C/)).toBeChecked();
    expect(obtenerCheckbox(/Tienda A/)).not.toBeChecked();
    expect(obtenerCheckbox(/Tienda A/)).toBeDisabled();
    expect(screen.getByRole('radio', { name: /^2 visitas/ })).toBeChecked();
    expect(campoPrimera()).toHaveValue('4500');
    expect(campoAdicional()).toHaveValue('1200');
    let resumen = obtenerResumen();
    expect(
      within(resumen).getByText('Tienda B (Cadena B)'),
    ).toBeInTheDocument();
    expect(
      within(resumen).getByText('Tienda C (Cadena C)'),
    ).toBeInTheDocument();
    expect(within(resumen).getByText(formatCOP(4500))).toBeInTheDocument();
    expect(within(resumen).getByText(formatCOP(1200))).toBeInTheDocument();

    unmount();
    render(<App />);
    await waitFor(() =>
      expect(obtenerCheckbox(/Tienda A/)).toBeInTheDocument(),
    );
    expect(obtenerCheckbox(/Tienda B/)).toBeChecked();
    expect(obtenerCheckbox(/Tienda C/)).toBeChecked();
    expect(campoPrimera()).toHaveValue('4500');
    expect(campoAdicional()).toHaveValue('1200');
    resumen = obtenerResumen();
    expect(
      within(resumen).getByText('Tienda B (Cadena B)'),
    ).toBeInTheDocument();
    expect(
      within(resumen).getByText('Tienda C (Cadena C)'),
    ).toBeInTheDocument();
  });
});
