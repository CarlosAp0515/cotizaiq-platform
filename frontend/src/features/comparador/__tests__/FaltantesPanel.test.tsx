import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { FaltantesPanel } from '../FaltantesPanel';
import { DEMO_FIXTURES } from '../../../services/contracts';

describe('FaltantesPanel (HU-09)', () => {
  it('identifica Huevos Kikes y las 3 tiendas faltantes sin declarar ganador', () => {
    render(
      <MemoryRouter>
        <FaltantesPanel data={DEMO_FIXTURES['sin-huevos']} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Sin ganador declarado')).toBeInTheDocument();
    expect(
      screen.getByText(/No encontramos una combinación completa/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Huevos Kikes')).toBeInTheDocument();
    expect(
      screen.getByText(/Faltante en: Tienda A, Tienda B, Tienda C/i),
    ).toBeInTheDocument();
  });

  it('confirma conservacion de la lista y preferencias y dispara reintento', () => {
    const onRetry = vi.fn();
    render(
      <MemoryRouter>
        <FaltantesPanel data={DEMO_FIXTURES['sin-huevos']} onRetry={onRetry} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/Tu lista y preferencias se conservan intactas/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/5 productos guardados/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Editar lista/i })).toHaveAttribute(
      'href',
      '/lista',
    );
    expect(
      screen.getByRole('link', { name: /Ajustar preferencias/i }),
    ).toHaveAttribute('href', '/preferencias');

    fireEvent.click(
      screen.getByRole('button', { name: /Reintentar comparación/i }),
    );
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
