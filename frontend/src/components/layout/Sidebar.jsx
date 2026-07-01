import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiList, FiPieChart, FiCpu, FiUser, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import styles from './Sidebar.module.css';

const Sidebar = () => {
  const { logout } = useAuth();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <FiHome /> },
    { path: '/transactions', label: 'Transactions', icon: <FiList /> },
    { path: '/analytics', label: 'Analytics', icon: <FiPieChart /> },
    { path: '/ai-advisor', label: 'AI Advisor', icon: <FiCpu /> },
    { path: '/profile', label: 'Profile', icon: <FiUser /> },
  ];

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        <ul className={styles.navList}>
          {navItems.map((item) => (
            <li key={item.path} className={styles.navItem}>
              <NavLink 
                to={item.path} 
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}
              >
                <span className={styles.icon}>{item.icon}</span>
                <span className={styles.label}>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className={styles.footer}>
        <button onClick={logout} className={styles.logoutButton}>
          <FiLogOut className={styles.icon} />
          <span className={styles.label}>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
