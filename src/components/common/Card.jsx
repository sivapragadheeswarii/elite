import React from 'react';

const Card = ({ children, className = '', title, subtitle, action }) => {
  return (
    <div
      className={`bg-white dark:bg-[#0D1B15] border border-[#E2E8F0] dark:border-[#1F3A2E] rounded-2xl p-5 md:p-6 shadow-xs hover:shadow-md transition-all duration-200 ${className}`}
    >
      {(title || action || subtitle) && (
        <div className="flex items-start justify-between mb-4 pb-3 border-b border-[#E2E8F0] dark:border-[#1F3A2E]">
          <div>
            {title && <h3 className="text-base md:text-lg font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0 ml-3">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;
