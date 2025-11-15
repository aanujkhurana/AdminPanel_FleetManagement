import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Tab,
  Tabs,
  Alert
} from '@mui/material';
import {
  Campaign,
  People,
  Send,
  Analytics,
  Message,
  TrendingUp
} from '@mui/icons-material';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import SMSCampaignManager from '../components/SMSCampaignManager';
import SMSAnalytics from '../components/SMSAnalytics';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`sms-tabpanel-${index}`}
      aria-labelledby={`sms-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export default function SMSMarketing() {
  const { showNotification } = useApp();
  const [tabValue, setTabValue] = useState(0);
  const [dashboardData, setDashboardData] = useState({
    totalCustomers: 0,
    recentCustomers: 0,
    activeCustomers: 0,
    smsCredits: 0,
    campaignsSent: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/sms/dashboard');
      if (response.data.success) {
        setDashboardData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching SMS dashboard data:', error);
      setError('Failed to load SMS dashboard data');
      showNotification('Failed to load SMS dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const StatCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 1,
              backgroundColor: `${color}.light`,
              color: `${color}.contrastText`,
              mr: 2
            }}
          >
            {icon}
          </Box>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" component="div" sx={{ mb: 1 }}>
          {loading ? '...' : value.toLocaleString()}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  if (error) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          SMS Marketing
        </Typography>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
        <Button 
          variant="contained" 
          onClick={fetchDashboardData}
          sx={{ mt: 2 }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        SMS Marketing
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage SMS campaigns and engage with your customers through targeted messaging
      </Typography>

      {/* Dashboard Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Total Customers"
            value={dashboardData.totalCustomers}
            icon={<People />}
            color="primary"
            subtitle="All registered customers"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Recent Customers"
            value={dashboardData.recentCustomers}
            icon={<TrendingUp />}
            color="success"
            subtitle="Last 30 days"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Active Customers"
            value={dashboardData.activeCustomers}
            icon={<Campaign />}
            color="info"
            subtitle="With active bookings"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="SMS Credits"
            value={dashboardData.smsCredits}
            icon={<Message />}
            color="warning"
            subtitle="Available credits"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Campaigns Sent"
            value={dashboardData.campaignsSent}
            icon={<Send />}
            color="secondary"
            subtitle="This month"
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab 
            label="Campaign Manager" 
            icon={<Campaign />}
            iconPosition="start"
          />
          <Tab 
            label="Analytics" 
            icon={<Analytics />}
            iconPosition="start"
          />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <SMSCampaignManager onRefresh={fetchDashboardData} />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <SMSAnalytics />
        </TabPanel>
      </Paper>
    </Box>
  );
}