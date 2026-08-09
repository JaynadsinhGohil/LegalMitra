import React from 'react';
import { Link } from 'react-router-dom';

export const EmptyState = ({
  title = 'No documents found',
  description = 'Upload your first legal document to get started.',
  actionLink = '/upload',
  actionLabel = 'Upload Document',
}) => {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-4">
      <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto">
        <span className="material-symbols-outlined text-3xl">description</span>
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
        <p className="text-slate-400 text-xs max-w-sm mx-auto">{description}</p>
      </div>
      {actionLink && actionLabel && (
        <Link
          to={actionLink}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-xs"
        >
          <span className="material-symbols-outlined text-base">add</span>
          {actionLabel}
        </Link>
      )}
    </div>
  );
};
