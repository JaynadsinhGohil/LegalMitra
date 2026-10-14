import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { LegalDisclaimer } from '../components/common/LegalDisclaimer';
import { Skeleton } from '../components/ui/Skeleton';

describe('Global Application States Components', () => {
  describe('EmptyState Component', () => {
    it('renders with default empty state information', () => {
      render(
        <MemoryRouter>
          <EmptyState />
        </MemoryRouter>
      );

      expect(screen.getByText('No documents found')).toBeInTheDocument();
      expect(screen.getByText('Upload your first legal document to get started.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Upload Document/i })).toBeInTheDocument();
    });

    it('renders with custom title, description, and action link', () => {
      render(
        <MemoryRouter>
          <EmptyState
            title="No search results"
            description="Try searching with a different term."
            actionLink="/custom-path"
            actionLabel="Reset Search"
          />
        </MemoryRouter>
      );

      expect(screen.getByText('No search results')).toBeInTheDocument();
      expect(screen.getByText('Try searching with a different term.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Reset Search/i })).toBeInTheDocument();
    });
  });

  describe('ErrorMessage Component', () => {
    it('renders error message string and triggers onRetry callback when clicked', () => {
      const handleRetry = vi.fn();
      render(
        <ErrorMessage
          message="Network timeout while connecting to server."
          onRetry={handleRetry}
        />
      );

      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument();
      expect(screen.getByText('Network timeout while connecting to server.')).toBeInTheDocument();

      const retryBtn = screen.getByRole('button', { name: /Try Again/i });
      expect(retryBtn).toBeInTheDocument();
      fireEvent.click(retryBtn);
      expect(handleRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe('LoadingSpinner Component', () => {
    it('renders loading spinner and customizable label', () => {
      render(<LoadingSpinner label="Analyzing document structure..." />);

      expect(screen.getByText('Analyzing document structure...')).toBeInTheDocument();
      expect(document.querySelector('.animate-spin')).toBeInTheDocument();
    });
  });

  describe('Skeleton Component', () => {
    it('renders placeholder with animation pulse', () => {
      const { container } = render(<Skeleton className="h-6 w-32" />);
      const skeletonElem = container.firstChild;
      expect(skeletonElem).toHaveClass('animate-pulse');
    });
  });

  describe('LegalDisclaimer Component', () => {
    it('renders banner variant with legal notice and informative details', () => {
      render(<LegalDisclaimer variant="banner" />);
      expect(screen.getByText('Legal Disclaimer & Notice')).toBeInTheDocument();
      expect(screen.getByText(/LegalMitra is an automated artificial intelligence tool/i)).toBeInTheDocument();
      expect(screen.getByText(/not a law firm/i)).toBeInTheDocument();
    });

    it('renders compact variant for sidebars and footers', () => {
      render(<LegalDisclaimer variant="compact" />);
      expect(screen.getByText(/LegalMitra is an AI assistant for educational comprehension only/i)).toBeInTheDocument();
    });
  });
});
