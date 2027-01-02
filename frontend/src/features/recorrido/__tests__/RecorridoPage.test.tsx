import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RecorridoPage } from '../RecorridoPage';
import { HistorialPage } from '../../historial/HistorialPage';
import { DemoProvider } from '../../../services/demoContext';

describe('RecorridoPage (HU-08) y HistorialPage (HU-10)', () => {
  it('muestra la recomendacion de 2 visitas en Tienda B + Tienda C con ahorro de $700', () => {
    render(
      <DemoProvider>
        <MemoryRouter>
          <RecorridoPage />
        </MemoryRouter>
      </DemoProvider>,
    );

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
