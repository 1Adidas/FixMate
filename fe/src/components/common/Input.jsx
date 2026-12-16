import React, { forwardRef, memo } from 'react';

export const Input = memo(
  forwardRef(
    (
      {
        label,
        error,
        helperText,
        icon: Icon,
        rightElement,
        className = '',
        id,
        ...props
      },
      ref
    ) => {
      const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

      return (
        <div className="w-full">
          {label && (
            <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 mb-1">
              {label}
            </label>
          )}
          <div className="relative rounded-lg shadow-xs">
            {Icon && (
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Icon className="h-4 w-4" />
              </div>
            )}
            <input
              ref={ref}
              id={inputId}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none transition-colors duration-150 focus:border-blue-500 ${
                Icon ? 'pl-9' : ''
              } ${rightElement ? 'pr-9' : ''} ${
                error ? 'border-rose-400' : 'border-slate-300'
              } ${className}`}
              {...props}
            />
            {rightElement && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">{rightElement}</div>
            )}
          </div>
          {error && <p className="mt-1 text-xs text-rose-500 font-medium">{error}</p>}
          {helperText && !error && <p className="mt-1 text-xs text-slate-500">{helperText}</p>}
        </div>
      );
    }
  )
);

Input.displayName = 'Input';

export const Select = memo(
  forwardRef(({ label, error, icon: Icon, children, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 mb-1">
            {label}
          </label>
        )}
        <div className="relative rounded-lg shadow-xs">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Icon className="h-4 w-4" />
            </div>
          )}
          <select
            ref={ref}
            id={inputId}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 outline-none appearance-none transition-colors duration-150 focus:border-blue-500 ${
              Icon ? 'pl-9' : ''
            } ${
              error ? 'border-rose-400' : 'border-slate-300'
            } ${className}`}
            {...props}
          >
            {children}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && <p className="mt-1 text-xs text-rose-500 font-medium">{error}</p>}
      </div>
    );
  })
);

Select.displayName = 'Select';

export default Input;
