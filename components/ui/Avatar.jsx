import React from 'react';

const Avatar = React.forwardRef(({ className = '', children, ...props }, ref) => (
  <div
    ref={ref}
    className={`inline-flex items-center justify-center rounded-lg bg-gray-100 dark:bg-[#111827] border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-gray-100 font-semibold overflow-hidden shadow-sm shrink-0 ${className}`}
    {...props}
  >
    {children}
  </div>
));
Avatar.displayName = 'Avatar';

const AvatarImage = React.forwardRef(({ src, alt = '', className = '', ...props }, ref) => (
  <img
    ref={ref}
    src={src}
    alt={alt}
    className={`h-full w-full object-cover ${className}`}
    {...props}
  />
));
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = React.forwardRef(({ className = '', ...props }, ref) => (
  <span
    ref={ref}
    className={`inline-flex items-center justify-center w-full h-full ${className}`}
    {...props}
  />
));
AvatarFallback.displayName = 'AvatarFallback';

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
};

export default Avatar;