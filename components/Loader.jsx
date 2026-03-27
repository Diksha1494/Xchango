import React from 'react';

const Loader = ({
  size = 'md',
  className = '',
  ...props
}) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  return (
    <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600 ${sizes[size]} ${className}`} {...props}>
      <span className="sr-only">Loading...</span>
    </div>
  );
};

const Skeleton = ({
  className = '',
  ...props
}) => {
  return (
    <div
      className={`animate-pulse bg-gray-200 rounded ${className}`}
      {...props}
    />
  );
};

export { Loader, Skeleton };