import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ComparadorPage } from '../ComparadorPage';
import { DemoProvider } from '../../../services/demoContext';

function renderComparador() {
  return render(
    <DemoProvider>
      <MemoryRouter>
        <ComparadorPage />
      </MemoryRouter>
    </DemoProvider>,
  );
}

describe('ComparadorPage (HU-07)', () => {
  it('muestra el Escenario 1 (+$1.000) con B + C ganadora en $44.600 y ahorro de $700', () => {
    renderComparador();
    expect(screen.getByText('Comparador de precios')).toBeInTheDocument();
    expect(screen.getAllByText('$44.600').length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Dividir la compra ahorra \$700/i),
    ).toBeInTheDocument();
  });

  it('muestra empate con preferencia por 1 visita en Escenario 2 (+$1.700)', () => {
    renderComparador();
    fireEvent.click(screen.getByRole('button', { name: 'Empate +$1.700' }));
    expect(
      screen.getByText(/Empate: preferir una visita/i),
    ).toBeInTheDocument();
  });

  it('no declara ganador y conserva la lista cuando faltan huevos en todas las tiendas', () => {
    renderComparador();
    fireEvent.click(screen.getByRole('button', { name: 'Faltan huevos' }));
    expect(screen.getByText('Sin ganador declarado')).toBeInTheDocument();
    expect(
      screen.getByText(/No encontramos una combinación completa/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Tu lista y preferencias se conservan intactas/i),
    ).toBeInTheDocument();
  });

  it('oculta porcentaje de ahorro cuando falta una tienda individual completa', () => {
    renderComparador();
    fireEvent.click(
      screen.getByRole('button', { name: 'Tienda A incompleta' }),
    );
    expect(
      screen.getByText(/Sin % de ahorro \(falta tienda completa\)/i),
    ).toBeInTheDocument();
  });
});
