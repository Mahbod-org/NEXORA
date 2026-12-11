import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Markdown } from '@/components/site/markdown';

describe('Markdown', () => {
  it('renders headings, paragraphs, lists and inline code', () => {
    render(
      <Markdown
        text={
          '## Heading\n\nA paragraph with `code` and **bold**.\n\n- first item\n- second item'
        }
      />
    );
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.textContent).toBe('Heading');
    expect(screen.getByText(/A paragraph with/)).toBeInTheDocument();
    expect(screen.getByText('code')).toBeInTheDocument();
    expect(screen.getByText('bold')).toBeInTheDocument();
    expect(screen.getByText('first item')).toBeInTheDocument();
    expect(screen.getByText('second item')).toBeInTheDocument();
  });

  it('does not render script tags from content', () => {
    const { container } = render(<Markdown text={'Safe <script></script>'} />);
    expect(container.querySelector('script')).toBeNull();
  });
});
