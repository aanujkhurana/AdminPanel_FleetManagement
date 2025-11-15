import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  AppBar, Toolbar, Typography, Button, Drawer, List, ListItem, 
  ListItemText, ListItemIcon, Box, Avatar, Menu, MenuItem, IconButton,
  Tooltip, Fade, Grow
} from '@mui/material';
import { 
  Dashboard, Business, DirectionsCar, People, Assignment, 
  AccountCircle, Logout, BookOnline, Payment, Build, CarRepair, 
  MonetizationOn, Analytics, Sms, Notifications, Settings
} from '@mui/icons-material';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', path: '/dashboard', icon: <Dashboard /> },
  { text: 'Branches', path: '/branches', icon: <Business /> },
  { text: 'Fleet', path: '/vehicles', icon: <DirectionsCar /> },
  { text: 'Bookings', path: '/bookings', icon: <BookOnline /> },
  { text: 'Customers', path: '/customers', icon: <People /> },
  { text: 'Maintenance', path: '/maintenances', icon: <Build /> },
  { text: 'Repairs', path: '/repairs', icon: <CarRepair /> },
  { text: 'Payments', path: '/payments', icon: <Payment /> },
  { text: 'Expenses', path: '/expenses', icon: <MonetizationOn /> },
  { text: 'Financial Reports', path: '/financial-reports', icon: <Analytics /> },
  { text: 'SMS Marketing', path: '/sms-marketing', icon: <Sms /> },
  { text: 'Activity Logs', path: '/logs', icon: <Assignment /> },
];

const MotionListItem = motion(ListItem);

export default function Layout() {
  const location = useLocation();
  const { user, logout } = useApp();
  const [anchorEl, setAnchorEl] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);

  const handleProfileClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleProfileClose();
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar 
        position="fixed" 
        elevation={0}
        sx={{ 
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ 
                fontWeight: 700,
                background: '#c20808ff',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Rent & Ride Admin
            </Typography>
          </motion.div>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title="Notifications" arrow>
              <IconButton 
                sx={{ 
                  color: 'text.primary',
                  '&:hover': { 
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    transform: 'scale(1.05)',
                  },
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <Notifications />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Settings" arrow>
              <IconButton 
                sx={{ 
                  color: 'text.primary',
                  '&:hover': { 
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    transform: 'scale(1.05)',
                  },
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <Settings />
              </IconButton>
            </Tooltip>
            
            <Button
              onClick={handleProfileClick}
              startIcon={<AccountCircle />}
              sx={{
                color: 'text.primary',
                borderRadius: 3,
                px: 2,
                '&:hover': {
                  backgroundColor: 'rgba(102, 126, 234, 0.1)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {user?.name || 'Admin'}
            </Button>
            
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleProfileClose}
              TransitionComponent={Fade}
              PaperProps={{
                sx: {
                  borderRadius: 2,
                  mt: 1,
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                },
              }}
            >
              <MenuItem 
                onClick={handleLogout}
                sx={{
                  borderRadius: 1,
                  mx: 1,
                  my: 0.5,
                  '&:hover': {
                    backgroundColor: 'error.light',
                    color: 'error.contrastText',
                  },
                }}
              >
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            border: 'none',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto', p: 1 }}>
          <List sx={{ gap: 0.5 }}>
            <AnimatePresence>
              {menuItems.map((item, index) => {
                const isSelected = location.pathname === item.path;
                return (
                  <motion.div
                    key={item.text}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <MotionListItem
                      component={Link}
                      to={item.path}
                      onMouseEnter={() => setHoveredItem(item.text)}
                      onMouseLeave={() => setHoveredItem(null)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      sx={{
                        borderRadius: 2,
                        mb: 0.5,
                        mx: 1,
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        backgroundColor: isSelected 
                          ? 'rgba(102, 126, 234, 0.1)' 
                          : 'transparent',
                        color: isSelected ? 'primary.main' : 'text.primary',
                        '&:hover': {
                          backgroundColor: isSelected 
                            ? 'rgba(102, 126, 234, 0.15)' 
                            : 'rgba(102, 126, 234, 0.05)',
                          transform: 'translateX(4px)',
                        },
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: isSelected ? 4 : 0,
                          height: '60%',
                          backgroundColor: 'primary.main',
                          borderRadius: '0 4px 4px 0',
                          transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        },
                      }}
                    >
                      <ListItemIcon 
                        sx={{ 
                          color: 'inherit',
                          minWidth: 40,
                          transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          transform: hoveredItem === item.text ? 'scale(1.1)' : 'scale(1)',
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText 
                        primary={item.text}
                        primaryTypographyProps={{
                          fontWeight: isSelected ? 600 : 500,
                          fontSize: '0.875rem',
                        }}
                      />
                    </MotionListItem>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </List>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
          minHeight: '100vh',
        }}
      >
        <Toolbar />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ padding: '24px' }}
        >
          <Outlet />
        </motion.div>
      </Box>
    </Box>
  );
}
