import React from 'react';

const Badge = ({
  children,
  variant = 'gold', // gold, emerald, ruby, amber, sapphire
  size = 'md', // sm, md, lg
  icon = null,
  className = '',
  ...props
}) => {
  const variantClasses = {
    gold: 'badge-gold',
    emerald: 'badge-emerald',
    ruby: 'badge-ruby',
    amber: 'badge-amber',
    sapphire: 'badge-sapphire',
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2',
  };

  return (
    <span
      className={`badge ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {icon && <span>{icon}</span>}
      {children}
    </span>
  );
};

export default Badge;
