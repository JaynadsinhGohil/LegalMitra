import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Dashboard } from '../pages/Dashboard';
import { LegacyDocumentRedirect } from '../App';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { reminderService } from '../services/reminderService';

vi.mock('../services/documentService', () => ({
  documentService: {
    getDocuments: vi.fn(),
    deleteDocument: vi.fn(),
  },
}));

vi.mock('../services/reminderService', () => ({
  reminderService: {
    getReminders: vi.fn(),
    dismissReminder: vi.fn(),
  },
}));

const mockAuthValue = {
  token: 'mock-jwt-token',
  user: { id: 'u1', username: 'Jaynadsinh' },
  logout: vi.fn(),
};

describe('Navigation and Routing Verifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Legacy Document URL Compatibility Redirects', () => {
    it('redirects /documents/:id to canonical /document/:id/results', async () => {
      let currentLocation;
      const ResultsTarget = () => {
        const location = useLocation();
        currentLocation = location;
        return <div>Target Results Page: {location.pathname}</div>;
      };

      render(
        <MemoryRouter initialEntries={['/documents/doc-abc-123']}>
          <Routes>
            <Route path="/documents/:id" element={<LegacyDocumentRedirect />} />
            <Route path="/document/:id/results" element={<ResultsTarget />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Target Results Page: /document/doc-abc-123/results')).toBeInTheDocument();
      });
      expect(currentLocation.pathname).toBe('/document/doc-abc-123/results');
    });

    it('redirects /document/:id/details to canonical /document/:id/results', async () => {
      let currentLocation;
      const ResultsTarget = () => {
        const location = useLocation();
        currentLocation = location;
        return <div>Target Results Page: {location.pathname}</div>;
      };

      render(
        <MemoryRouter initialEntries={['/document/doc-xyz-789/details']}>
          <Routes>
            <Route path="/document/:id/details" element={<LegacyDocumentRedirect />} />
            <Route path="/document/:id/results" element={<ResultsTarget />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Target Results Page: /document/doc-xyz-789/results')).toBeInTheDocument();
      });
      expect(currentLocation.pathname).toBe('/document/doc-xyz-789/results');
    });
  });

  describe('Dashboard Document Navigation Links', () => {
    const mockDocuments = [
      {
        id: 'doc-completed',
        title: 'Employment Agreement',
        originalFileName: 'employment.pdf',
        documentType: 'employment_contract',
        language: 'English',
        fileSize: 102400,
        status: 'completed',
        createdAt: '2026-10-01T10:00:00Z',
      },
      {
        id: 'doc-processing',
        title: 'NDA Agreement',
        originalFileName: 'nda.pdf',
        documentType: 'nda',
        language: 'English',
        fileSize: 204800,
        status: 'processing',
        createdAt: '2026-10-02T10:00:00Z',
      },
      {
        id: 'doc-failed',
        title: 'Damaged Scan',
        originalFileName: 'scan.pdf',
        documentType: 'other',
        language: 'English',
        fileSize: 51200,
        status: 'failed',
        createdAt: '2026-10-03T10:00:00Z',
      },
    ];

    const mockReminders = [
      {
        _id: 'rem-1',
        documentId: { _id: 'doc-completed', title: 'Employment Agreement' },
        label: 'Probation End Date',
        date: '2026-12-01T00:00:00Z',
        note: 'Schedule performance review',
      },
    ];

    it('renders links to /document/:id/results for completed documents and reminders', async () => {
      documentService.getDocuments.mockResolvedValue(mockDocuments);
      reminderService.getReminders.mockResolvedValue(mockReminders);

      render(
        <AuthContext.Provider value={mockAuthValue}>
          <MemoryRouter initialEntries={['/dashboard']}>
            <Dashboard />
          </MemoryRouter>
        </AuthContext.Provider>
      );

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'Employment Agreement' })).toBeInTheDocument();
      });

      // Find all anchor links for Employment Agreement
      const completedLinks = screen.getAllByRole('link', { name: /Employment Agreement/i });
      expect(completedLinks.length).toBeGreaterThan(0);
      completedLinks.forEach((link) => {
        expect(link.getAttribute('href')).toBe('/document/doc-completed/results');
      });

      // Find all anchor links for NDA Agreement (processing)
      const processingLinks = screen.getAllByRole('link', { name: /NDA Agreement/i });
      expect(processingLinks.length).toBeGreaterThan(0);
      processingLinks.forEach((link) => {
        expect(link.getAttribute('href')).toBe('/document/doc-processing/processing');
      });

      // Find all anchor links for Damaged Scan (failed)
      const failedLinks = screen.getAllByRole('link', { name: /Damaged Scan/i });
      expect(failedLinks.length).toBeGreaterThan(0);
      failedLinks.forEach((link) => {
        expect(link.getAttribute('href')).toBe('/document/doc-failed/processing');
      });

      // Verify the reminder link points to /document/doc-completed/results
      const reminderDocLink = screen.getByTitle('Employment Agreement');
      expect(reminderDocLink.getAttribute('href')).toBe('/document/doc-completed/results');
    });

    it('removes both document and associated reminders when a document is deleted', async () => {
      documentService.getDocuments.mockResolvedValue(mockDocuments);
      reminderService.getReminders.mockResolvedValue(mockReminders);
      documentService.deleteDocument.mockResolvedValue({ success: true });

      render(
        <AuthContext.Provider value={mockAuthValue}>
          <MemoryRouter initialEntries={['/dashboard']}>
            <Dashboard />
          </MemoryRouter>
        </AuthContext.Provider>
      );

      await waitFor(() => {
        expect(screen.getByText('Probation End Date')).toBeInTheDocument();
      });

      // Click delete button for the completed document
      const deleteButtons = screen.getAllByTitle('Delete Document');
      fireEvent.click(deleteButtons[0]);

      // Confirmation modal should open
      await waitFor(() => {
        expect(screen.getByText('Delete Legal Document?')).toBeInTheDocument();
      });

      // Confirm delete inside modal dialog
      const modal = screen.getByRole('dialog');
      const confirmButton = within(modal).getByRole('button', { name: 'Delete Document' });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(documentService.deleteDocument).toHaveBeenCalledWith('doc-completed', 'mock-jwt-token');
      });

      // Document should be removed from view
      await waitFor(() => {
        expect(screen.queryByText('Probation End Date')).not.toBeInTheDocument();
      });
    });
  });
});
