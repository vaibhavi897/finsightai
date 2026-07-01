import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown, FiActivity, FiTarget, FiCpu, FiRefreshCw } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import IncomeExpenseChart from '../../components/charts/IncomeExpenseChart';
import TransactionTable from '../../components/tables/TransactionTable';
import { getSummary, getMonthlyTrends, getHealthScore } from '../../services/analyticsService';
import { getTransactions } from '../../services/transactionService';
import { getLatestInsight, generateInsights } from '../../services/aiService';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    summary: null,
    trends: [],
    healthScore: null,
    recentTransactions: []
  });
  const [insight, setInsight] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [summaryData, trendsData, healthData, transactionsData, latestInsight] = await Promise.all([
        getSummary().catch(() => null),
        getMonthlyTrends().catch(() => []),
        getHealthScore().catch(() => null),
        getTransactions().catch(() => []),
        getLatestInsight().catch(() => null)
      ]);

      setData({
        summary: summaryData,
        trends: Array.isArray(trendsData) ? trendsData : [],
        healthScore: healthData,
        recentTransactions: Array.isArray(transactionsData) ? transactionsData : []
      });
      setInsight(latestInsight);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setAiError('');
      const newInsight = await generateInsights();
      setInsight(newInsight);
    } catch (err) {
      setAiError(err.response?.data?.message || 'Failed to generate financial insights.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} />;

  const { summary, trends, healthScore, recentTransactions } = data;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={styles.dashboard}
    >
      <div className={styles.header}>
        <h1>Dashboard Overview</h1>
        <p className={styles.subtitle}>Welcome back! Here's your financial summary.</p>
      </div>

      <div className={styles.summaryCards}>
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ color: 'var(--accent-income)', backgroundColor: 'rgba(46, 204, 113, 0.1)' }}>
            <FiTrendingUp />
          </div>
          <div className={styles.statInfo}>
            <p>Total Income</p>
            <h3>${summary?.totalIncome?.toFixed(2) || '0.00'}</h3>
          </div>
        </Card>
        
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ color: 'var(--accent-expense)', backgroundColor: 'rgba(231, 76, 60, 0.1)' }}>
            <FiTrendingDown />
          </div>
          <div className={styles.statInfo}>
            <p>Total Expenses</p>
            <h3>${summary?.totalExpense?.toFixed(2) || '0.00'}</h3>
          </div>
        </Card>
        
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ color: 'var(--primary-color)', backgroundColor: 'rgba(11, 25, 44, 0.1)' }}>
            <FiTarget />
          </div>
          <div className={styles.statInfo}>
            <p>Net Balance</p>
            <h3>${summary?.savings?.toFixed(2) || '0.00'}</h3>
          </div>
        </Card>
        
        <Card className={styles.statCard}>
          <div className={styles.statIcon} style={{ color: 'var(--accent-ai)', backgroundColor: 'rgba(241, 196, 15, 0.1)' }}>
            <FiActivity />
          </div>
          <div className={styles.statInfo}>
            <p>Health Score</p>
            <h3 style={{ color: 'var(--accent-ai)' }}>{healthScore?.score || 0}/100</h3>
          </div>
        </Card>
      </div>

      <div className={styles.mainGrid}>
        <Card className={styles.chartSection}>
          <div className={styles.cardHeader}>
            <h3>Income vs Expense</h3>
          </div>
          <IncomeExpenseChart data={trends} />
        </Card>

        <Card className={styles.aiSection}>
          <div className={styles.cardHeader}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="text-ai"><FiCpu /></span> AI Financial Insight
            </h3>
            {insight && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleGenerate} 
                disabled={generating}
                style={{ padding: '4px 8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <FiRefreshCw className={generating ? styles.spinIcon : ''} />
                Regenerate
              </Button>
            )}
          </div>
          
          <div className={styles.aiCardContent}>
            {generating ? (
              <div className={styles.generatingState}>
                <div style={{ 
                  width: '24px', 
                  height: '24px', 
                  border: '3px solid rgba(0, 0, 0, 0.1)', 
                  borderLeftColor: 'var(--accent-ai)', 
                  borderRadius: '50%',
                  animation: 'local-spin 1s linear infinite'
                }}></div>
                <p>Analyzing financial patterns...</p>
              </div>
            ) : aiError ? (
              <div className={styles.aiErrorState}>
                <p style={{ color: 'var(--accent-expense)', fontSize: '0.9rem', marginBottom: '8px' }}>{aiError}</p>
                <Button variant="outline" size="sm" onClick={handleGenerate}>
                  Try Again
                </Button>
              </div>
            ) : insight ? (
              <>
                <div className={styles.healthStatus}>
                  <p><strong>Status:</strong> {healthScore?.status || 'Active'}</p>
                  <p className={styles.suggestion}>{insight.summary}</p>
                </div>
                <div className={styles.aiMeta}>
                  Generated: {new Date(insight.generatedAt).toLocaleString()}
                </div>
                <div className={styles.aiActions}>
                  <Link to="/ai-advisor" style={{ textDecoration: 'none', width: '100%' }}>
                    <Button variant="primary" size="sm" style={{ width: '100%', marginTop: '12px' }}>
                      Open AI Advisor
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <div className={styles.aiEmptyState}>
                <p>No AI insights generated yet. Let FinSight AI analyze your income, expenses, and budgets to provide personalized advice.</p>
                <Button variant="primary" size="sm" onClick={handleGenerate} style={{ marginTop: '12px', width: '100%' }}>
                  Generate Insights
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card className={styles.transactionsSection}>
        <div className={styles.cardHeader}>
          <h3>Recent Transactions</h3>
        </div>
        <TransactionTable transactions={recentTransactions} maxItems={5} />
      </Card>

    </motion.div>
  );
};

export default Dashboard;
