import { render, screen } from '@testing-library/react';
import { MarkdownView } from '@/features/notes/MarkdownView';

describe('MarkdownView XSS safety (NFR-06)', () => {
  it('renders safe markdown elements properly', () => {
    render(
      <MarkdownView
        content={`## Section Title

Paragraph with **bold**, *italic*, \`inline\`, and [Safe Link](https://example.com).

- Item one
- Item two

\`\`\`ts
const x = 1;
\`\`\``}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Section Title' })).toBeInTheDocument();
    expect(screen.getByText('bold').tagName).toBe('STRONG');
    expect(screen.getByText('italic').tagName).toBe('EM');
    expect(screen.getByText('inline').tagName).toBe('CODE');
    expect(screen.getByRole('link', { name: 'Safe Link' })).toHaveAttribute(
      'href',
      'https://example.com/',
    );
    expect(screen.getByText('Item one')).toBeInTheDocument();
    expect(screen.getByText('const x = 1;')).toBeInTheDocument();
  });

  it('neutralizes raw HTML tags and javascript: links', () => {
    const { container } = render(
      <MarkdownView
        content={`<script>alert(1)</script>

<img src=x onerror="alert(2)">

[Bad Link](javascript:alert(3))`}
      />,
    );

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Bad Link' })).toBeNull();
    expect(screen.getByText('Bad Link')).toBeInTheDocument();
    expect(container.textContent).toContain('<script>alert(1)</script>');
  });
});
