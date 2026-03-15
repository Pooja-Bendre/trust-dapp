import React from 'react';
import { motion } from 'framer-motion';

const Card = ({
  children,
  className = '',
  hover = true,
  padding = 'default', // none, sm, default, lg
  onClick = null,
  ...props
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    default: 'p-6 md:p-8',
    lg: 'p-8 md:p-10',
  };

  const baseClasses = `card ${paddingClasses[padding]} ${className}`;
  const hoverClasses = hover ? 'hover:shadow-card-hover hover:-translate-y-1' : '';
  const clickableClasses = onClick ? 'cursor-pointer' : '';

  if (hover || onClick) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`${baseClasses} ${hoverClasses} ${clickableClasses}`}
        onClick={onClick}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={baseClasses} {...props}>
      {children}
    </div>
  );
};

export default Card;
