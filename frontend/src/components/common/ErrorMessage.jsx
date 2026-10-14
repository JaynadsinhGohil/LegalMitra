import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

export const ErrorMessage = ({ message = 'Something went wrong. Please try again.', onRetry }) => {
  return (
    <Card color="coral" shadow="hard" padding="md" className="text-center space-y-4 max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-2xl bg-coral text-white border-2 border-ink flex items-center justify-center mx-auto shadow-hard-sm">
        <AlertCircle className="w-7 h-7" />
      </div>
      <div className="space-y-1 font-body">
        <h4 className="font-display font-extrabold text-lg text-ink">Oops! Something went wrong</h4>
        <p className="text-ink font-semibold text-sm">{message}</p>
      </div>
      {onRetry && (
        <Button
          variant="primary"
          size="sm"
          onClick={onRetry}
          iconLeft={RefreshCw}
          className="mx-auto"
        >
          Try Again
        </Button>
      )}
    </Card>
  );
};
