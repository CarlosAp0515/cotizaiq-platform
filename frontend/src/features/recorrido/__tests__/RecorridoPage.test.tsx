import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RecorridoPage } from '../RecorridoPage';
import { HistorialPage } from '../../historial/HistorialPage';
import { DemoProvider } from '../../../services/demoContext';

function renderRecorrido() {
  return render(
    <DemoProvider>
      <MemoryRouter>
        <RecorridoPage />
      </MemoryRouter>
    </DemoProvider>,
  );
}

describe('RecorridoPage (HU-08)', () => {
  it('Escenario 1 (+$1.000): separa Visita 1 y Visita 2 en B + C por $44.600 y muestra ahorro de $700', () => {
    renderRecorrido();

    expect(
      screen.getByText(/Compra en Tienda B \+ Tienda C/i),
    ).toBeInTheDocument();
    expect(screen.getByText('$44.600')).toBeInTheDocument();
    expect(
      screen.getByText(/Dividir la compra ahorra \$700/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Visita 1 · Tienda B/i)).toBeInTheDocument();
    expect(screen.getByText(/Visita 2 · Tienda C/i)).toBeInTheDocument();
  });

  it('Escenario 2 (+$1.700): respeta desempate por menor numero de visitas (Tienda B, $45.300)', () => {
    renderRecorrido();

    fireEvent.click(screen.getByRole('button', { name: 'Empate +$1.700' }));
    expect(screen.getByText(/Compra en Tienda B$/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Empate: preferir una visita/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Visita 1 · Tienda B/i)).toBeInTheDocument();
    expect(screen.queryByText(/Visita 2/i)).not.toBeInTheDocument();
  });

  it('Escenario 3 (+$5.000): recomienda Tienda B ($45.300) indicando que evita gastar $3.300 mas', () => {
    renderRecorrido();

    fireEvent.click(screen.getByRole('button', { name: '1 Visita +$5.000' }));
    expect(screen.getByText(/Compra en Tienda B$/i)).toBeInTheDocument();
    expect(screen.getByText(/evita gastar \$3\.300 más/i)).toBeInTheDocument();
  });

  it('oculta porcentaje de ahorro cuando falta una tienda individual completa', () => {
    renderRecorrido();

    fireEvent.click(
      screen.getByRole('button', { name: 'Tienda A incompleta' }),
    );
    expect(
      screen.getByText(/no se muestra porcentaje de ahorro/i),
    ).toBeInTheDocument();
  });

  it('maneja estados de carga, error con reintento y faltantes sin declarar ganador', () => {
    renderRecorrido();

    fireEvent.click(screen.getByRole('button', { name: 'Carga' }));
    expect(
      screen.getByText(/Preparando tu recorrido de compra/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Error' }));
    expect(
      screen.getByText(/No pudimos cargar tu recorrido en este momento/i),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(
      screen.getByText(/Compra en Tienda B \+ Tienda C/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Faltan huevos' }));
    expect(screen.getByText('Sin ganador declarado')).toBeInTheDocument();
    expect(screen.getByText(/Huevos Kikes/i)).toBeInTheDocument();
  });
});

describe('HistorialPage (HU-10)', () => {
  it('al recalcular en Historial crea version v2 sin sobrescribir la version anterior', () => {
    render(
      <DemoProvider>
        <MemoryRouter>
          <HistorialPage />
        </MemoryRouter>
      </DemoProvider>,
    );

    expect(screen.getAllByText(/^v1$/i).length).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: /Recalcular ahora/i }));
    expect(screen.getByText(/v2 · Recalculada/i)).toBeInTheDocument();
    expect(screen.getAllByText(/^v1$/i).length).toBe(2);
  });
});
