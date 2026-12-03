import React from 'react';

export const StatusBadge = ({ status, label }) => {
  const isHealthy = status === 'Healthy' || status === 'Connected' || status === true;
  const isWarning = status === 'Degraded' || status === 'Connecting';

  const badgeColor = isHealthy
    ? 'bg-emerald-500/10 text-emerald-700 border-emerald-300'
    : isWarning
    ? 'bg-amber-500/10 text-amber-700 border-amber-300'
    : 'bg-rose-500/10 text-rose-700 border-rose-300';

  const dotColor = isHealthy
    ? 'bg-emerald-500'
    : isWarning
    ? 'bg-amber-500'
    : 'bg-rose-500';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${badgeColor}`}
    >
      <span className={`w-2 h-2 rounded-full ${dotColor} animate-pulse`} />
      {label || status}
    </span>
  );
};

export default StatusBadge;
