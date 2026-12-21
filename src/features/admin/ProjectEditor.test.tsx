import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AdminLocaleProvider } from '@/features/admin/AdminLocaleProvider';
import { ProjectEditorForm } from '@/features/admin/projects/ProjectEditorForm';

describe('ProjectEditorForm (FR-16, 04 §7.2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('enforces conditional EN fields for public and restricted projects and submits clean payload', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AdminLocaleProvider>
          <ProjectEditorForm
            saving={false}
            errorMessage={null}
            fieldErrors={{}}
            onSubmit={onSubmit}
            onCancel={vi.fn()}
          />
        </AdminLocaleProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Slug (kebab-case)'), 'demo-api');
    await user.selectOptions(screen.getByLabelText('Status'), 'public');
    await user.type(screen.getByLabelText('Title'), 'Demo API');
    await user.type(screen.getByLabelText('Summary'), 'Short summary.');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Required when status is Public.');
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Context & Problem (Markdown)'), 'Context text');
    await user.type(screen.getByLabelText('Architecture / Technical Decisions (Markdown)'), 'Arch');
    await user.type(screen.getByLabelText('Trade-offs (Markdown)'), 'Tradeoffs');
    await user.type(screen.getByLabelText('Results / Metrics Narrative (Markdown)'), 'Results');
    await user.click(screen.getByRole('button', { name: 'Add metric' }));
    await user.type(screen.getByLabelText('Label'), 'Latency');
    await user.type(screen.getByLabelText('Value'), '90 ms');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        slug: 'demo-api',
        status: 'public',
        translations: {
          en: expect.objectContaining({
            title: 'Demo API',
            metrics: [{ label: 'Latency', value: '90 ms' }],
          }),
        },
      }),
    );
  });

  it('warns when changing the slug of a published project', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AdminLocaleProvider>
          <ProjectEditorForm
            initial={{
              id: 5,
              slug: 'live-slug',
              domain: 'software-engineering',
              status: 'public',
              is_featured: false,
              sort_order: 1,
              tech_stack: [],
              repo_url: null,
              demo_url: null,
              cover_image_url: null,
              year: 2026,
              published_at: '2026-12-20T00:00:00Z',
              created_at: null,
              updated_at: null,
              deleted_at: null,
              translations: {
                en: {
                  title: 'Live',
                  summary: 'Summary',
                  restricted_summary: null,
                  context: 'c',
                  architecture: 'a',
                  tradeoffs: 't',
                  results: 'r',
                  metrics: [],
                },
              },
            }}
            saving={false}
            errorMessage={null}
            fieldErrors={{}}
            onSubmit={vi.fn()}
            onCancel={vi.fn()}
          />
        </AdminLocaleProvider>
      </MemoryRouter>,
    );

    const slugInput = screen.getByLabelText('Slug (kebab-case)');
    await user.clear(slugInput);
    await user.type(slugInput, 'renamed-slug');

    expect(
      screen.getByText('Warning: changing the slug of a published item changes its public URL.'),
    ).toBeInTheDocument();
  });
});
