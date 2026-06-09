import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResearchForm } from '@/components/forms/ResearchForm';

describe('ResearchForm', () => {
  it('renders all input fields', () => {
    render(<ResearchForm />);
    expect(screen.getByLabelText(/Target Industry/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Geography/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Preferred Client Type/i)).toBeInTheDocument();
  });

  it('shows validation error for empty niche on submit', () => {
    render(<ResearchForm />);
    const submitButton = screen.getByRole('button', { name: /Generate Report/i });
    fireEvent.click(submitButton);
    expect(screen.getByText(/Target industry is required/i)).toBeInTheDocument();
  });

  it('disables submit button while loading', async () => {
    render(<ResearchForm />);
    const nicheInput = screen.getByLabelText(/Target Industry/i);
    fireEvent.change(nicheInput, { target: { value: 'Dental Practices' } });

    const submitButton = screen.getByRole('button', { name: /Generate Report/i });

    // Mock fetch to simulate loading state
    global.fetch = vi.fn(() =>
      new Promise(() => {}) // never resolves, keeps loading
    );

    fireEvent.click(submitButton);
    expect(submitButton).toBeDisabled();
  });
});
