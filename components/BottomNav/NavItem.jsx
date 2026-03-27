import React from 'react';

export default function NavItem({
  icon: Icon,
  label,
  active = false,
  badge = null,
  onClick,
  highlight = false,
  className = '',
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl transition-all active:scale-95 ${
        active
          ? 'text-indigo-600'
          : 'text-gray-600 hover:text-gray-800'
      } ${highlight ? '' : ''} ${className}`}
    >
      {/* Icon container */}
      <div
        className={`relative transition-all ${
          active ? 'scale-110' : 'scale-100'
        }`}
      >
        <Icon
          className={`h-6 w-6 ${
            highlight
              ? 'text-red-500'
              : active
              ? 'text-indigo-600'
              : 'text-gray-600'
          }`}
        />

        {/* Badge */}
        {badge && (
          <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {badge}
          </div>
        )}

        {/* Active indicator */}
        {active && !highlight && (
          <div className="absolute -bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-indigo-600" />
        )}
      </div>

      {/* Label */}
      <span
        className={`text-xs font-medium transition-colors ${
          highlight
            ? 'text-red-600'
            : active
            ? 'text-indigo-600'
            : 'text-gray-600'
        }`}
      >
        {label}
      </span>
    </button>
  );
}
