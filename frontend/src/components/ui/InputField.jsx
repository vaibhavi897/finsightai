import React from 'react';
import styles from './UI.module.css';

const InputField = React.forwardRef(({ label, error, ...props }, ref) => {
  return (
    <div className={styles.inputGroup}>
      {label && <label className={styles.label}>{label}</label>}
      <input ref={ref} className={`${styles.input} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
});

InputField.displayName = 'InputField';
export default InputField;
