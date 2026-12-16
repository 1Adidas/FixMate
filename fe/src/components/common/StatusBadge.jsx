import React from 'react';
import { ORDER_STATUS_MAP } from '../../utils/constants';

export const StatusBadge = ({ statusId, statusName, className = '' }) => {
  const statusInfo = ORDER_STATUS_MAP[statusId] || {
    name: statusName || 'Không xác định',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${statusInfo.badgeClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusInfo.dotClass}`} />
      <span>{statusName || statusInfo.name}</span>
    </span>
  );
};

export default StatusBadge;
