import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

export const EmptyState = ({
  title = 'No documents found',
  description = 'Upload your first legal document to get started.',
  actionLink = '/upload',
  actionLabel = 'Upload Document',
}) => {
  return (
    <Card color="white" shadow="hard" padding="lg" className="text-center space-y-5">
      <div className="w-16 h-16 bg-sun text-ink border-2 border-ink rounded-2xl flex items-center justify-center mx-auto shadow-hard-sm">
        <FileText className="w-8 h-8" />
      </div>
      <div className="space-y-1.5 font-body">
        <h3 className="font-display font-extrabold text-xl text-ink">{title}</h3>
        <p className="text-ink-muted text-sm max-w-md mx-auto font-medium">{description}</p>
      </div>
      {actionLink && actionLabel && (
        <div className="pt-2">
          <Link to={actionLink}>
            <Button variant="primary" size="md" iconLeft={Plus}>
              {actionLabel}
            </Button>
          </Link>
        </div>
      )}
    </Card>
  );
};
