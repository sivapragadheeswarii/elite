import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = forwardRef(
  (
    {
      label,
      error,
      type = 'text',
      placeholder = '',
      className = '',
      icon: Icon,
      required = false,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPasswordType = type === 'password';
    const inputType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-3 text-[#64748B] dark:text-[#94A3B8] pointer-events-none">
              <Icon className="w-4 h-4" />
            </div>
          )}

          <input
            ref={ref}
            type={inputType}
            placeholder={placeholder}
            className={`w-full bg-white dark:bg-[#12231C] border ${
              error
                ? 'border-rose-500/80 focus:ring-rose-500'
                : 'border-[#E2E8F0] dark:border-[#1F3A2E] focus:border-emerald-500 focus:ring-emerald-500/20'
            } rounded-xl ${
              Icon ? 'pl-9' : 'px-3.5'
            } ${
              isPasswordType ? 'pr-10' : 'pr-3.5'
            } py-2.5 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 dark:placeholder-[#94A3B8] transition-all outline-none focus:ring-2 ${className}`}
            {...props}
          />

          {isPasswordType && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer p-1 rounded focus:outline-none"
              title={showPassword ? 'Hide Password' : 'Show Password'}
              tabIndex="-1"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
              ) : (
                <Eye className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
              )}
            </button>
          )}
        </div>
        {error && <span className="text-xs text-rose-500 font-medium">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
