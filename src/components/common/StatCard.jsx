import React from 'react';

const StatCard = ({
  title,
  value,
  subValue,
  icon: Icon,
  trend = 'neutral', // 'positive' | 'negative' | 'neutral'
  badgeText,
  iconBg = 'bg-slate-100 text-slate-700',
  className = '',
}) => {
  const trendColor =
    trend === 'positive'
      ? 'text-emerald-600'
      : trend === 'negative'
      ? 'text-rose-600'
      : 'text-slate-800';

  return (
    <div className={`bg-white border border-slate-100/90 rounded-2xl p-4 md:p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {title}
          </span>
          <h4 className={`text-xl md:text-2xl font-bold tracking-tight mt-1 ${trendColor}`}>
            {value}
          </h4>
          {subValue && (
            <span className="text-xs text-slate-500 font-medium mt-0.5">
              {subValue}
            </span>
          )}
        </div>

        {Icon && (
          <div className={`p-2.5 rounded-xl transition-transform group-hover:scale-105 shrink-0 ${iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {badgeText && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
