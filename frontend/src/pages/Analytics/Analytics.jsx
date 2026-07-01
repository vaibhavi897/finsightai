import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import IncomeExpenseChart from '../../components/charts/IncomeExpenseChart';
import CategoryPieChart from '../../components/charts/CategoryPieChart';
import { getSummary, getMonthlyTrends } from '../../services/analyticsService';
import { getBudgetUtilization } from '../../services/budgetService';
import { getTransactions } from '../../services/transactionService';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    summary: null,
    trends: [],
    budgets: [],
    categoryData: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const date = new Date();
        const [summaryData, trendsData, budgetsData, transactionsData] = await Promise.all([
          getSummary().catch(() => null),
          getMonthlyTrends().catch(() => []),
          getBudgetUtilization(date.getMonth() + 1, date.getFullYear()).catch(() => []),
          getTransactions().catch(() => [])
        ]);
        
        // Calculate category spending from transactions
        const expenses = Array.isArray(transactionsData) ? transactionsData.filter(t => t.type === 'expense') : [];
        const catMap = {};
        expenses.forEach(t => {
          catMap[t.category || 'Other'] = (catMap[t.category || 'Other'] || 0) + parseFloat(t.amount || 0);
        });
        const categoryData = Object.keys(catMap).map(k => ({ name: k, value: catMap[k] }));

        setData({
          summary: summaryData,
          trends: Array.isArray(trendsData) ? trendsData : [],
          budgets: Array.isArray(budgetsData) ? budgetsData : [],
          categoryData
        });
      } catch (err) {
        setError('Failed to load analytics data.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} />;

  const { summary, trends, budgets, categoryData } = data;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
    >
      <div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '8px' }}>Analytics & Reports</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Deep dive into your financial habits.</p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        <Card>
          <h3 style={{ marginBottom: '16px' }}>Income vs Expense</h3>
          <IncomeExpenseChart data={trends} />
        </Card>
        
        <Card>
          <h3 style={{ marginBottom: '16px' }}>Expense by Category</h3>
          <CategoryPieChart data={categoryData} />
        </Card>
      </div>

      <Card>
        <h3 style={{ marginBottom: '24px' }}>Budget Utilization</h3>
        {budgets.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No budgets set. Create budgets to track utilization.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {budgets.map(b => {
              const percentage = Math.min((b.spent_amount / b.budget_amount) * 100, 100);
              let color = 'var(--accent-income)';
              if (percentage > 75) color = 'var(--accent-ai)';
              if (percentage >= 100) color = 'var(--accent-expense)';
              
              return (
                <div key={b.budget_id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 500 }}>{b.category_name}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      ${parseFloat(b.spent_amount).toFixed(2)} / ${parseFloat(b.budget_amount).toFixed(2)}
                    </span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: 'var(--bg-color)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `\${percentage}%`, backgroundColor: color, transition: 'width 0.5s ease' }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default Analytics;
