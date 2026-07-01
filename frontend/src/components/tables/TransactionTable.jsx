import React from 'react';
import styles from './Table.module.css';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const TransactionTable = ({ transactions, onEdit, onDelete, maxItems }) => {
  const displayTransactions = maxItems ? transactions.slice(0, maxItems) : transactions;

  if (!transactions || transactions.length === 0) {
    return <div className={styles.emptyTable}>No transactions found.</div>;
  }

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th>Amount</th>
            { (onEdit || onDelete) && <th>Actions</th> }
          </tr>
        </thead>
        <tbody>
          {displayTransactions.map((tx) => (
            <tr key={tx.id}>
              <td>{new Date(tx.date).toLocaleDateString()}</td>
              <td>{tx.description || '-'}</td>
              <td>
                <span className={styles.categoryBadge}>{tx.category}</span>
              </td>
              <td className={tx.type === 'income' ? 'text-income' : 'text-expense'}>
                {tx.type === 'income' ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
              </td>
              { (onEdit || onDelete) && (
                <td>
                  <div className={styles.actionButtons}>
                    {onEdit && <button className={styles.iconBtn} onClick={() => onEdit(tx)}><FiEdit2 /></button>}
                    {onDelete && <button className={`\${styles.iconBtn} \${styles.danger}`} onClick={() => onDelete(tx.id)}><FiTrash2 /></button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
