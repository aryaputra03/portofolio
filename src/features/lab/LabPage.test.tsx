import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { vi } from 'vitest';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { isLocale } from '@/lib/i18n/types';
import LabPage from '@/pages/LabPage';

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

function renderLab(entry = '/en/lab') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/:locale" element={<Guard />}>
          <Route path="lab" element={<LabPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('LabPage (FR-10, FR-11, NFR-08)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates both simulations via accessible sliders and resets rate limiter', async () => {
    mockReducedMotion(false);
    const user = userEvent.setup();
    renderLab('/en/lab');

    const requestRateSlider = screen.getByLabelText('Request rate');
    fireEvent.change(requestRateSlider, { target: { value: '30' } });
    expect(requestRateSlider).toHaveValue('30');
    expect(screen.getByText(/Rejected: [1-9]/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(requestRateSlider).toHaveValue('12');

    const thresholdSlider = screen.getByLabelText('Decision threshold');
    fireEvent.change(thresholdSlider, { target: { value: '0' } });
    expect(screen.getByTestId('cm-tp')).toHaveTextContent('100');
    expect(screen.getByTestId('cm-fp')).toHaveTextContent('100');
    expect(screen.getByText('Recall: 1.00')).toBeInTheDocument();
  });

  it('automatically shows static summaries when prefers-reduced-motion: reduce is active', () => {
    mockReducedMotion(true);
    renderLab('/id/lab');

    expect(screen.getByRole('status')).toHaveTextContent(/Mode hemat gerak aktif/);
    expect(screen.getByText('Token bucket — ringkasan statis')).toBeInTheDocument();
    expect(screen.getByText('Threshold explorer — ringkasan statis')).toBeInTheDocument();
    expect(screen.queryByLabelText('Laju request')).not.toBeInTheDocument();
  });
});
