import React from 'react';
import styles from './UI.module.css';

const EmptyState = ({ title, message, icon }) => {
  return (
    <div className={styles.emptyState}>
      {icon && <div className={styles.emptyIcon}>{icon}</div>}
      <h3 className={styles.emptyTitle}>{title}</h3>
      <p className={styles.emptyMessage}>{message}</p>
    </div>
  );
};

export default EmptyState;
