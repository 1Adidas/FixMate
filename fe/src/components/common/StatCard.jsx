import React from 'react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'blue',
}) => {
  const ICON_COLORS = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    purple: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  const iconStyle = ICON_COLORS[color] || ICON_COLORS.blue;

  return (
    <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-xs flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            {title}
          </span>
          <div className="text-xl font-bold text-slate-900 tracking-tight">
            {value}
          </div>
          {subtitle && <p className="text-xs text-slate-500 pt-0.5">{subtitle}</p>}
        </div>

        {Icon && (
          <div className={`p-2.5 rounded-lg border shrink-0 ${iconStyle}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center text-[11px] text-slate-600">
          <span className="font-semibold text-emerald-600 mr-1">{trend}</span>
          <span>so với tháng trước</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
