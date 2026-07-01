import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import styles from './Layout.module.css';

const Layout = () => {
  return (
    <div className={styles.layout}>
      <Navbar />
      <div className={styles.mainContainer}>
        <Sidebar />
        <main className={styles.content}>
          <div className={styles.pageWrapper}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
