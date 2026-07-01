import React from 'react';
import styles from './UI.module.css';

const Button = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => {
  return (
    <button 
      className={`${styles.btn} ${styles[`btn-${variant}`]} ${styles[`btn-${size}`]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
