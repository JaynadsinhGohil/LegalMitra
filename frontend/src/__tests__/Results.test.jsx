import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Results } from '../pages/Results';
import { AuthContext } from '../context/AuthContext';

beforeEach(() => {
  window.speechSynthesis = {
    speak: vi.fn(),
    cancel: vi.fn(),
  };
  global.SpeechSynthesisUtterance = vi.fn().mockImplementation((text) => ({ text }));
});

const mockAuthValue = {
  token: 'mock-jwt-token',
  user: { id: 'u1', name: 'Jaynadsinh' },
};

describe('Results Page', () => {
  it('renders skeleton loading state initially', () => {
    global.fetch = vi.fn(() => new Promise(() => {}));

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/document/doc123/results']}>
          <Routes>
            <Route path="/document/:id/results" element={<Results />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders error state when fetch fails', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ success: false, message: 'Document not found' }),
    });

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/document/doc123/results']}>
          <Routes>
            <Route path="/document/:id/results" element={<Results />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Analysis Not Found')).toBeInTheDocument();
    });
    expect(screen.getByText(/Failed to retrieve document analysis report/i)).toBeInTheDocument();
    expect(screen.getByText('Return to Dashboard')).toBeInTheDocument();
  });

  it('renders full analysis report with risk levels, legal disclaimer, and lawyer consultation callout', async () => {
    const mockDocument = {
      id: 'doc123',
      title: 'Residential Lease Agreement',
      originalFileName: 'lease.pdf',
      status: 'completed',
      analysis: {
        documentType: 'Residential Lease Agreement',
        plainSummary: 'A standard one-year residential lease agreement between landlord and tenant.',
        parties: ['Landlord: Jane Doe', 'Tenant: John Smith'],
        keyDates: [
          { label: 'Lease Commencement', date: '2026-11-01', note: 'Start date' },
        ],
        keyTakeaways: [
          'Rent is due on the 1st of every month.',
          'Tenant must provide 60 days notice prior to moving out.',
        ],
        risks: [
          {
            title: 'Automatic Rent Escalation',
            severity: 'high',
            explanation: 'The landlord reserves unilateral right to increase rent by 15% without prior notice.',
            sourceQuote: 'Rent may increase up to 15% without notice.',
          },
          {
            title: 'Pet Fee Non-Refundable',
            severity: 'low',
            explanation: 'Pet deposit is non-refundable.',
            sourceQuote: 'Pet deposit of $250 is strictly non-refundable.',
          },
        ],
        actionItems: [
          { task: 'Set up automated bank transfer for monthly rent', priority: 'high', dueDate: '2026-11-01' },
        ],
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: { document: mockDocument },
      }),
    });

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/document/doc123/results']}>
          <Routes>
            <Route path="/document/:id/results" element={<Results />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    // Wait for document to load
    await waitFor(() => {
      expect(screen.getAllByText('Residential Lease Agreement').length).toBeGreaterThan(0);
    });

    // Plain summary
    expect(screen.getByText(/A standard one-year residential lease agreement/i)).toBeInTheDocument();

    // High severity risk title and explanation
    expect(screen.getByText('Automatic Rent Escalation')).toBeInTheDocument();
    expect(screen.getByText(/The landlord reserves unilateral right to increase rent/i)).toBeInTheDocument();

    // Verbatim clause quote
    expect(screen.getByText(/Rent may increase up to 15% without notice/i)).toBeInTheDocument();

    // Key takeaways
    expect(screen.getByText(/Rent is due on the 1st of every month/i)).toBeInTheDocument();

    // Action items
    expect(screen.getByText(/Set up automated bank transfer for monthly rent/i)).toBeInTheDocument();

    // Legal disclaimer header
    expect(screen.getByText('Legal Disclaimer & Notice')).toBeInTheDocument();

    // High severity lawyer consultation callout
    expect(screen.getByText(/Consider consulting a lawyer:/i)).toBeInTheDocument();

    // PDF and Markdown export buttons
    expect(screen.getByRole('button', { name: /Download PDF/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download Markdown/i })).toBeInTheDocument();
  });

  it('redirects to processing page when document is still processing', async () => {
    const mockDocument = {
      id: 'doc123',
      title: 'Pending Lease',
      status: 'extracting',
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: { document: mockDocument },
      }),
    });

    let testLocation;
    const LocationWatcher = () => {
      const location = useLocation();
      testLocation = location;
      return <div>Processing Target Page: {location.pathname}</div>;
    };

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/document/doc123/results']}>
          <Routes>
            <Route path="/document/:id/results" element={<Results />} />
            <Route path="/document/:id/processing" element={<LocationWatcher />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Processing Target Page: /document/doc123/processing')).toBeInTheDocument();
    });
    expect(testLocation.pathname).toBe('/document/doc123/processing');
  });
});
