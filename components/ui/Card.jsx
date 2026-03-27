import React from 'react';

const Card = React.forwardRef(({ className = '', ...props }, ref) => (
  <div
    ref={ref}
    className={`rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] shadow-sm transition-all duration-200 ${className}`}
    {...props}
  />
));
Card.displayName = 'Card';

const CardHeader = React.forwardRef(({ className = '', ...props }, ref) => (
  <div ref={ref} className={`border-b border-gray-200 dark:border-gray-800 px-6 py-4 ${className}`} {...props} />
));
CardHeader.displayName = 'CardHeader';

const CardFooter = React.forwardRef(({ className = '', ...props }, ref) => (
  <div ref={ref} className={`border-t border-gray-200 dark:border-gray-800 px-6 py-4 ${className}`} {...props} />
));
CardFooter.displayName = 'CardFooter';

const CardTitle = React.forwardRef(({ className = '', ...props }, ref) => (
  <h2 ref={ref} className={`text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight ${className}`} {...props} />
));
CardTitle.displayName = 'CardTitle';

const CardDescription = React.forwardRef(({ className = '', ...props }, ref) => (
  <p ref={ref} className={`text-sm font-medium text-gray-500 dark:text-gray-400 ${className}`} {...props} />
));
CardDescription.displayName = 'CardDescription';

const CardContent = React.forwardRef(({ className = '', ...props }, ref) => (
  <div ref={ref} className={`px-6 py-4 ${className}`} {...props} />
));
CardContent.displayName = 'CardContent';

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};

export default Card;
