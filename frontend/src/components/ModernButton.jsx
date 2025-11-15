import React from 'react';
import { Button } from '@mui/material';
import { motion } from 'framer-motion';

const ModernButton = ({ 
  children, 
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  startIcon = null,
  endIcon = null,
  onClick = null,
  disabled = false,
  fullWidth = false,
  sx = {},
  ...props 
}) => {
  const buttonVariants = {
    hover: { 
      scale: 1.05,
      y: -2,
      transition: { 
        type: "spring", 
        stiffness: 400, 
        damping: 10 
      }
    },
    tap: { scale: 0.95 }
  };

  return (
    <motion.div
      variants={buttonVariants}
      whileHover={!disabled ? "hover" : {}}
      whileTap={!disabled ? "tap" : {}}
      style={{ width: fullWidth ? '100%' : 'auto' }}
    >
      <Button
        variant={variant}
        color={color}
        size={size}
        startIcon={startIcon}
        endIcon={endIcon}
        onClick={onClick}
        disabled={disabled}
        fullWidth={fullWidth}
        sx={{
          borderRadius: 2,
          fontWeight: 600,
          textTransform: 'none',
          boxShadow: variant === 'contained' ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none',
          '&:hover': {
            boxShadow: variant === 'contained' ? '0 8px 20px rgba(102, 126, 234, 0.6)' : 'none',
          },
          '&:disabled': {
            opacity: 0.6,
          },
          ...sx,
        }}
        {...props}
      >
        {children}
      </Button>
    </motion.div>
  );
};

export default ModernButton;