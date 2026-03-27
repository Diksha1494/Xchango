import React from 'react';

const Loader = ({ size = 'md', variant = 'spinner' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  if (variant === 'skeleton') {
    return (
      <div className={`${sizeClasses[size]} rounded-lg bg-gray-200 animate-pulse dark:bg-slate-700`} />
    );
  }

  return (
    <svg
      className={`${sizeClasses[size]} animate-spin text-gray-600 dark:text-slate-300`}
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

export { Loader };
export default Loader;
