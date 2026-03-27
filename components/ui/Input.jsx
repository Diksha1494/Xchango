import React from 'react';

const Input = React.forwardRef(({ className = '', label, icon, ...props }, ref) => (
  <label className="block space-y-1.5">
    {label ? <span className="text-xs uppercase tracking-wide font-semibold text-gray-500 dark:text-gray-400">{label}</span> : null}
    <div className="relative">
      {icon ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
          {icon}
        </span>
      ) : null}
        <input
          ref={ref}
          className={`w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111827] px-3 py-2 text-sm font-medium text-gray-900 dark:text-gray-100 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-gray-900 dark:focus:border-gray-100 ${icon ? 'pl-9' : ''} ${className}`}
          {...props}
        />
    </div>
  </label>
));
Input.displayName = 'Input';

export { Input };
export default Input;
