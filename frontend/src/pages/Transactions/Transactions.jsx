import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import Modal from '../../components/ui/Modal';
import InputField from '../../components/ui/InputField';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';
import TransactionTable from '../../components/tables/TransactionTable';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from '../../services/transactionService';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTxId, setDeletingTxId] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    category: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await getTransactions();
      setTransactions(data);
    } catch (err) {
      setError('Failed to fetch transactions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleOpenModal = (tx = null) => {
    if (tx) {
      setEditingTx(tx);
      setFormData({
        amount: tx.amount,
        type: tx.type,
        category: tx.category,
        date: new Date(tx.date).toISOString().split('T')[0],
        description: tx.description || ''
      });
    } else {
      setEditingTx(null);
      setFormData({
        amount: '',
        type: 'expense',
        category: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    try {
      if (editingTx) {
        await updateTransaction(editingTx.id, formData);
      } else {
        await createTransaction(formData);
      }
      setIsModalOpen(false);
      fetchTransactions();
    } catch (err) {
      alert('Failed to save transaction: ' + (err.response?.data?.message || err.message));
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteTransaction(deletingTxId);
      setIsDeleteOpen(false);
      setDeletingTxId(null);
      fetchTransactions();
    } catch (err) {
      alert('Failed to delete transaction.');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} />;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Transactions</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your income and expenses.</p>
        </div>
        <Button onClick={() => handleOpenModal()} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <FiPlus /> Add Transaction
        </Button>
      </div>

      <Card>
        <TransactionTable 
          transactions={transactions} 
          onEdit={handleOpenModal} 
          onDelete={(id) => { setDeletingTxId(id); setIsDeleteOpen(true); }} 
        />
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
      >
        <form onSubmit={handleSaveTransaction}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 500 }}>Type</label>
              <select 
                name="type" 
                value={formData.type} 
                onChange={handleFormChange}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <InputField 
                label="Amount" 
                type="number" 
                name="amount" 
                step="0.01" 
                required 
                value={formData.amount} 
                onChange={handleFormChange} 
              />
            </div>
          </div>
          <InputField 
            label="Category" 
            type="text" 
            name="category" 
            required 
            value={formData.category} 
            onChange={handleFormChange} 
            placeholder="e.g., Groceries, Salary"
          />
          <InputField 
            label="Date" 
            type="date" 
            name="date" 
            required 
            value={formData.date} 
            onChange={handleFormChange} 
          />
          <InputField 
            label="Description (Optional)" 
            type="text" 
            name="description" 
            value={formData.description} 
            onChange={handleFormChange} 
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog 
        isOpen={isDeleteOpen} 
        onClose={() => setIsDeleteOpen(false)} 
        onConfirm={confirmDelete}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction? This action cannot be undone."
      />
    </motion.div>
  );
};

export default Transactions;
