import React from 'react';
import Modal from './Modal';
import Button from './Button';
import styles from './UI.module.css';

const ConfirmationDialog = ({ isOpen, onClose, onConfirm, title, message }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className={styles.confirmationMessage}>{message}</p>
      <div className={styles.dialogActions}>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>Confirm</Button>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
