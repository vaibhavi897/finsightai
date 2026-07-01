import React from 'react';
import { FiSearch, FiBell, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <nav className={styles.navbar}>
      <div className={styles.logoContainer}>
        <div className={styles.logo}></div>
        <span className={styles.projectName}>FinSight AI</span>
      </div>
      
      <div className={styles.navActions}>
        <div className={styles.searchBox}>
          <FiSearch className={styles.searchIcon} />
          <input type="text" placeholder="Search..." className={styles.searchInput} />
        </div>
        
        <button className={styles.iconButton}>
          <FiBell />
        </button>
        
        <div className={styles.userProfile}>
          <FiUser className={styles.userIcon} />
          <span className={styles.userName}>{user?.name || 'Guest'}</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
