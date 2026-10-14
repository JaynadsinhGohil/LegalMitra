import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Chat } from '../pages/Chat';
import { AuthContext } from '../context/AuthContext';

const mockAuthValue = {
  token: 'mock-jwt-token',
  API_URL: 'http://localhost:5000/api',
  user: { id: 'u1', username: 'jaynadsinh' },
};

describe('Chat Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('renders empty chat state with suggested questions and prompt banner', async () => {
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/documents/doc123')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: {
              document: {
                id: 'doc123',
                title: 'Rental Agreement',
                analysis: { documentType: 'Residential Lease' },
              },
            },
          }),
        });
      }
      if (url.includes('/chat/history')) {
        return Promise.resolve({
          ok: true,
          json: async () => [],
        });
      }
      return Promise.reject(new Error(`Unhandled URL: ${url}`));
    });

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/chat?id=doc123']}>
          <Routes>
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Ask Anything About This Document')).toBeInTheDocument();
    });

    // Check placeholder in input
    expect(screen.getByPlaceholderText(/Ask a question about this document/i)).toBeInTheDocument();

    // Check dynamic suggestion prompts
    expect(screen.getAllByText(/What is the penalty for breaking this lease early/i).length).toBeGreaterThan(0);
  });

  it('renders chat message history with citations and citation preview', async () => {
    const mockHistory = [
      {
        _id: 'm1',
        role: 'user',
        content: 'What is the penalty for late rent payment?',
      },
      {
        _id: 'm2',
        role: 'assistant',
        content: 'A $50 late charge applies if rent is not received by the 5th day.',
        citations: [
          {
            chunkId: 'chk99',
            page: 2,
            quote: 'A late charge of $50 will be assessed if rent is received after the 5th.',
          },
        ],
      },
    ];

    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/documents/doc123')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: {
              document: {
                id: 'doc123',
                title: 'Rental Agreement',
                analysis: { documentType: 'Residential Lease' },
              },
            },
          }),
        });
      }
      if (url.includes('/chat/history')) {
        return Promise.resolve({
          ok: true,
          json: async () => mockHistory,
        });
      }
      return Promise.reject(new Error(`Unhandled URL: ${url}`));
    });

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/chat?id=doc123']}>
          <Routes>
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    // Verify messages
    await waitFor(() => {
      expect(screen.getByText('What is the penalty for late rent payment?')).toBeInTheDocument();
    });

    expect(screen.getByText(/A \$50 late charge applies/i)).toBeInTheDocument();

    // Verify citation pill is displayed
    const citationButton = screen.getByRole('button', { name: /Page 2 Passage/i });
    expect(citationButton).toBeInTheDocument();

    // Click citation pill to reveal modal
    fireEvent.click(citationButton);
    expect(screen.getByText(/Document Source Passage \(Page 2\)/i)).toBeInTheDocument();
    expect(screen.getByText(/A late charge of \$50 will be assessed/i)).toBeInTheDocument();
  });

  it('displays typing indicator and streams message on submission', async () => {
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.includes('/documents/doc123')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { document: { id: 'doc123', title: 'Test Document' } },
          }),
        });
      }
      if (url.includes('/chat/history')) {
        return Promise.resolve({
          ok: true,
          json: async () => [],
        });
      }
      if (url.includes('/chat/stream')) {
        const stream = new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(encoder.encode('data: {"type":"delta","delta":"Security deposit is $1,000."}\n\n'));
            controller.enqueue(encoder.encode('data: {"type":"done"}\n\n'));
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          },
        });

        return Promise.resolve({
          ok: true,
          body: stream,
        });
      }
      return Promise.reject(new Error(`Unhandled URL: ${url}`));
    });

    render(
      <AuthContext.Provider value={mockAuthValue}>
        <MemoryRouter initialEntries={['/chat?id=doc123']}>
          <Routes>
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Ask a question about this document/i)).toBeInTheDocument();
    });

    const textarea = screen.getByPlaceholderText(/Ask a question about this document/i);
    fireEvent.change(textarea, { target: { value: 'How much is the deposit?' } });

    // Press Enter to send
    fireEvent.keyDown(textarea, { key: 'Enter', code: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getByText(/Security deposit is \$1,000\./i)).toBeInTheDocument();
    });
  });
});
