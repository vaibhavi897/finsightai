import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiDownload, FiLogOut } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import InputField from '../../components/ui/InputField';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { getProfile, updateProfile } from '../../services/profileService';
import { exportCsv } from '../../services/reportService';

const Profile = () => {
  const { logout, user } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '', preferences: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfile({
          name: data.name || user?.name || '',
          email: data.email || user?.email || '',
          preferences: data.preferences ? JSON.stringify(data.preferences) : ''
        });
      } catch (err) {
        setError('Failed to fetch profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateProfile({
        name: profile.name,
        preferences: profile.preferences ? JSON.parse(profile.preferences) : {}
      });
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportCsv();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'finsight_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to export data. Please try again.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}
    >
      <div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiUser /> Profile Settings
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Manage your personal information and preferences.</p>
      </div>

      {error && <ErrorState message={error} />}
      {success && <div style={{ padding: '16px', backgroundColor: 'rgba(46, 204, 113, 0.1)', color: 'var(--accent-income)', borderRadius: '8px', borderLeft: '4px solid var(--accent-income)' }}>{success}</div>}

      <Card>
        <h3 style={{ marginBottom: '24px' }}>Personal Information</h3>
        <form onSubmit={handleSave}>
          <InputField 
            label="Full Name" 
            name="name" 
            value={profile.name} 
            onChange={handleChange} 
            required
          />
          <InputField 
            label="Email Address" 
            name="email" 
            type="email" 
            value={profile.email} 
            disabled 
          />
          <InputField 
            label="Preferences (JSON format)" 
            name="preferences" 
            value={profile.preferences} 
            onChange={handleChange} 
            placeholder='{"currency": "USD"}'
          />
          <div style={{ marginTop: '24px' }}>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
          <h3>Export Data</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Download a complete report of your transactions and analytics.</p>
          <Button variant="outline" onClick={handleExport} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <FiDownload /> Export CSV
          </Button>
        </Card>

        <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px', borderLeft: '4px solid var(--accent-expense)' }}>
          <h3>Account Actions</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Log out of your account on this device.</p>
          <Button variant="danger" onClick={logout} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <FiLogOut /> Logout
          </Button>
        </Card>
      </div>
    </motion.div>
  );
};

export default Profile;
