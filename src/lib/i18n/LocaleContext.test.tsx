import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { LOCALE_STORAGE_KEY } from '@/lib/i18n/types';
import { isLocale } from '@/lib/i18n/types';
import { useParams } from 'react-router-dom';

function StatefulFormProbe() {
  const location = useLocation();
  const [draft, setDraft] = useState('');

  return (
    <div>
      <input aria-label="Draft input" value={draft} onChange={(e) => setDraft(e.target.value)} />
      <p data-testid="search">{location.search}</p>
      <p data-testid="pathname">{location.pathname}</p>
    </div>
  );
}

function Guard() {
  const { locale } = useParams();
  if (!isLocale(locale)) return null;
  return <PublicLayout locale={locale} />;
}

describe('Locale switching (FR-04, FR-05, D2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('switches EN <-> ID in URL and localStorage without resetting query string or form state', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/en/projects?domain=data-science']}>
        <Routes>
          <Route path="/:locale" element={<Guard />}>
            <Route path="projects" element={<StatefulFormProbe />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    const input = screen.getByLabelText('Draft input');
    await user.type(input, 'Keep my filter draft');

    expect(screen.getByTestId('pathname')).toHaveTextContent('/en/projects');
    expect(screen.getByTestId('search')).toHaveTextContent('?domain=data-science');
    expect(document.documentElement.lang).toBe('en');

    await user.click(screen.getByRole('button', { name: 'Switch language to Indonesian' }));

    expect(screen.getByTestId('pathname')).toHaveTextContent('/id/projects');
    expect(screen.getByTestId('search')).toHaveTextContent('?domain=data-science');
    expect(input).toHaveValue('Keep my filter draft');
    expect(document.documentElement.lang).toBe('id');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('id');
  });
});
