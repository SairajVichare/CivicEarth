import React from 'react';

const GlassCard = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`rounded-2xl transition-all duration-300 p-6 glass-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassCard;
