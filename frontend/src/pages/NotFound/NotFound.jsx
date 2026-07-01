import React from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}
    >
      <div style={{ textAlign: 'center' }}>
        <EmptyState 
          title="404 - Page Not Found" 
          message="The page you are looking for does not exist." 
        />
        <Link to="/">
          <Button>Go to Home</Button>
        </Link>
      </div>
    </motion.div>
  );
};

export default NotFound;
