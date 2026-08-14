import React, { forwardRef } from 'react';

const Select = forwardRef(
  (
    {
      label,
      options = [],
      error,
      className = '',
      required = false,
      ...props
    },
    ref
  ) => {
    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}
        <select
          ref={ref}
          className={`w-full bg-white dark:bg-[#12231C] border ${
            error ? 'border-rose-500/80 focus:ring-rose-500' : 'border-[#E2E8F0] dark:border-[#1F3A2E] focus:border-emerald-500 focus:ring-emerald-500/20'
          } rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-all outline-none focus:ring-2 cursor-pointer ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value || opt} value={opt.value || opt} className="bg-white text-[#0F172A] dark:bg-[#0D1B15] dark:text-[#F8FAFC]">
              {opt.label || opt}
            </option>
          ))}
        </select>
        {error && <span className="text-xs text-rose-500 font-medium">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
