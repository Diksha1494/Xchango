import React from 'react';

const Card = ({
  children,
  className = '',
  hover = true,
  padding = 'p-6',
  ...props
}) => {
  const baseClasses = 'rounded-2xl border border-white/20 bg-white/70 backdrop-blur-lg shadow-xl transition-all duration-200';

  const hoverClasses = hover ? 'hover:shadow-2xl hover:-translate-y-1' : '';

  const classes = `${baseClasses} ${hoverClasses} ${padding} ${className}`;

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;