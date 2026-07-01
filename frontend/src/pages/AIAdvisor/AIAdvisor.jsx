import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCpu, FiCheck, FiAlertTriangle, FiTrendingUp, FiActivity, FiTarget, FiRefreshCw } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { getLatestInsight, generateInsights } from '../../services/aiService';
import styles from './AIAdvisor.module.css';

const AIAdvisor = () => {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const fetchLatest = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getLatestInsight();
      setInsight(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch AI insights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError('');
      const data = await generateInsights();
      setInsight(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate new AI insights. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    fetchLatest();
  }, []);

  if (loading) {
    return (
      <div className={styles.container} style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !insight) {
    return (
      <div className={styles.container}>
        <ErrorState message={error} />
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
          <Button variant="primary" onClick={fetchLatest}>Retry Loading</Button>
        </div>
      </div>
    );
  }

  // Empty state (no insights generated yet)
  if (!insight && !generating) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.titleSection}>
            <h1 className={styles.title}>
              <FiCpu /> AI Financial Advisor
            </h1>
            <p className={styles.subtitle}>Get personalized, data-driven financial advice.</p>
          </div>
        </div>
        <Card style={{ padding: '40px 20px' }}>
          <EmptyState 
            title="No Insights Available" 
            message="You haven't generated any AI financial insights yet. Let FinSight AI analyze your income, expenses, and budget utilization to give you customized recommendations."
            icon={<FiCpu />}
          />
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
            <Button variant="primary" size="lg" onClick={handleGenerate}>
              Generate Your First Insight
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={styles.container}
    >
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h1 className={styles.title}>
            <FiCpu className="text-ai" /> AI Financial Advisor
          </h1>
          <p className={styles.subtitle}>Personalized financial advice powered by Gemini AI and live transaction data.</p>
        </div>
        <Button 
          variant="primary" 
          onClick={handleGenerate} 
          disabled={generating}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <FiRefreshCw className={generating ? styles.spin : ''} />
          {generating ? 'Analyzing data...' : 'Regenerate Insights'}
        </Button>
      </div>

      {generating ? (
        <Card>
          <div className={styles.generatingContainer}>
            <FiRefreshCw size={48} className={`${styles.spin} text-ai`} />
            <h3>Consulting FinSight AI...</h3>
            <p>We are running diagnostics on your transactions, comparing budgets, and preparing your custom financial strategy.</p>
          </div>
        </Card>
      ) : (
        <>
          <div className={styles.grid}>
            {/* Overview / Financial Summary Card */}
            <Card className={styles.fullWidthCard}>
              <h2 className={styles.cardTitle}>
                <FiActivity className="text-ai" /> Financial Summary
              </h2>
              <p className={styles.summaryText}>{insight.summary}</p>
            </Card>

            {/* Recommendations Card */}
            <Card>
              <h2 className={styles.cardTitle}>
                <FiCheck style={{ color: 'var(--accent-income)' }} /> Key Recommendations
              </h2>
              {insight.recommendations && insight.recommendations.length > 0 ? (
                <ul className={styles.list}>
                  {insight.recommendations.map((rec, index) => (
                    <li key={index} className={styles.listItem}>
                      <span className={`${styles.listIcon} ${styles.recommendationIcon}`}>{index + 1}</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.adviceText}>No recommendations available at this time.</p>
              )}
            </Card>

            {/* Spending Risks Card */}
            <Card>
              <h2 className={styles.cardTitle}>
                <FiAlertTriangle style={{ color: 'var(--accent-expense)' }} /> Spending Risks
              </h2>
              {insight.risks && insight.risks.length > 0 ? (
                <ul className={styles.list}>
                  {insight.risks.map((risk, index) => (
                    <li key={index} className={styles.listItem}>
                      <span className={`${styles.listIcon} ${styles.riskIcon}`}>!</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.adviceText} style={{ color: 'var(--accent-income)' }}>No major financial risks identified. Keep up the good work!</p>
              )}
            </Card>

            {/* Budget & Cost Cutting Advice Card */}
            <Card>
              <h2 className={styles.cardTitle}>
                <FiTrendingUp style={{ color: 'var(--primary-color)' }} /> Budget & Cost Advice
              </h2>
              <div>
                <h4 className={styles.sectionHeader}>Budget Advice</h4>
                <p className={styles.adviceText}>{insight.budgetAdvice || 'No specific budget advice generated.'}</p>
                
                {insight.savingOpportunities && (
                  <>
                    <h4 className={styles.sectionHeader}>Saving Opportunities</h4>
                    <p className={styles.adviceText}>{insight.savingOpportunities}</p>
                  </>
                )}
              </div>
            </Card>

            {/* Savings Goal Suggestions Card */}
            <Card>
              <h2 className={styles.cardTitle}>
                <FiTarget style={{ color: 'var(--accent-ai)' }} /> Goal Suggestion
              </h2>
              <div className={styles.goalCardContent}>
                <p className={styles.adviceText}>Based on your cash flow and current saving rate, FinSight AI proposes the following objective:</p>
                <div className={styles.highlightBox}>
                  <div className={styles.highlightBoxTitle}>Target Objective</div>
                  <div className={styles.goalBadge}>
                    <FiTarget style={{ color: 'var(--accent-ai)' }} /> {insight.goalSuggestion || 'Set up a 3-month savings plan.'}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className={styles.footer}>
            <span>Generated using Google Gemini API</span>
            <span>Last Updated: {new Date(insight.generatedAt).toLocaleString()}</span>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default AIAdvisor;
