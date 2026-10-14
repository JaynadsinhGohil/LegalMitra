import React from 'react';
import { Badge } from '../ui/Badge';
import { CheckCircle2, Clock, Upload, AlertCircle } from 'lucide-react';

export const StatusBadge = ({ status = 'ready' }) => {
  const normalized = (status || '').toLowerCase();

  if (normalized === 'completed' || normalized === 'ready') {
    return (
      <Badge variant="low" icon={CheckCircle2} size="md">
        {status}
      </Badge>
    );
  }

  if (normalized === 'processing') {
    return (
      <Badge variant="medium" icon={Clock} size="md" className="animate-pulse">
        {status}
      </Badge>
    );
  }

  if (normalized === 'uploaded') {
    return (
      <Badge variant="sky" icon={Upload} size="md">
        {status}
      </Badge>
    );
  }

  return (
    <Badge variant="high" icon={AlertCircle} size="md">
      {status}
    </Badge>
  );
};
