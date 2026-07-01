import React from 'react';
import styles from './UI.module.css';

const ErrorState = ({ message }) => {
  return (
    <div className={styles.errorState}>
      <h3 className={styles.errorTitle}>Oops! Something went wrong.</h3>
      <p className={styles.errorMessage}>{message || 'An unexpected error occurred.'}</p>
    </div>
  );
};

export default ErrorState;
