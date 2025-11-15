import React, { useState, useEffect } from 'react';
import {
  Grid, Card, CardContent, Typography, Box, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, Button, IconButton, Tooltip, Select, MenuItem,
  FormControl, InputLabel, Switch, FormControlLabel, Divider,
  Alert, AlertTitle
} from '@mui/material';
import { 
  Business, DirectionsCar, People, TrendingUp, MonetizationOn, 
  Receipt, Analytics, TrendingDown, Payment, Refresh, Launch,
  Settings, Dashboard as DashboardIcon, BarChart, PieChart,
  Timeline, Assessment, Speed, Warning
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LineChart, Line, AreaChart, Area, BarChart as RechartsBarChart, Bar,
  PieChart as RechartsPieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, Legend, ResponsiveContainer
} from 'recharts';
import { branchesAPI, vehiclesAPI, logsAPI, financesAPI, dashboardAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../components/NotificationProvider';
import LoadingSpinner from '../components/LoadingSpinner';
import BranchAnalytics from '../components/BranchAnalytics';
import VehicleAnalytics from '../components/VehicleAnalytics';
import FinancialDashboard from '../components/FinancialDashboard';
import DashboardSettings from '../components/DashboardSettings';
import dashboardAnalyticsService from '../services/dashboardAnalyticsService';

const StatCard = ({ title, value, icon, color = 'primary', trend = null, onClick = null, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    whileHover={{ y: -4 }}
  >
    <Card 
      sx={{ 
        cursor: onClick ? 'pointer' : 'default',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(135deg, ${color === 'primary' ? '#667eea' : 
            color === 'success' ? '#10b981' : 
            color === 'warning' ? '#f59e0b' : 
            color === 'error' ? '#ef4444' : 
            color === 'info' ? '#3b82f6' : '#667eea'} 0%, ${
            color === 'primary' ? '#764ba2' : 
            color === 'success' ? '#059669' : 
            color === 'warning' ? '#d97706' : 
            color === 'error' ? '#dc2626' : 
            color === 'info' ? '#2563eb' : '#764ba2'} 100%)`,
        },
      }} 
      onClick={onClick}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box sx={{ flex: 1 }}>
            <Typography 
              color="text.secondary" 
              gutterBottom 
              variant="body2"
              sx={{ fontWeight: 500, mb: 1 }}
            >
              {title}
            </Typography>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 + 0.2, type: "spring" }}
            >
              <Typography variant="h3" component="div" sx={{ fontWeight: 700, mb: 1 }}>
                {value}
              </Typography>
            </motion.div>
            {trend !== null && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 + 0.4 }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {trend > 0 ? (
                    <TrendingUp sx={{ color: 'success.main', fontSize: 18, mr: 0.5 }} />
                  ) : (
                    <TrendingDown sx={{ color: 'error.main', fontSize: 18, mr: 0.5 }} />
                  )}
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: trend > 0 ? 'success.main' : 'error.main',
                      fontWeight: 600,
                    }}
                  >
                    {Math.abs(trend).toFixed(1)}%
                  </Typography>
                </Box>
              </motion.div>
            )}
          </Box>
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 + 0.3, type: "spring" }}
          >
            <Box 
              sx={{ 
                p: 2,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${color === 'primary' ? 'rgba(102, 126, 234, 0.1)' : 
                  color === 'success' ? 'rgba(16, 185, 129, 0.1)' : 
                  color === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 
                  color === 'error' ? 'rgba(239, 68, 68, 0.1)' : 
                  color === 'info' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(102, 126, 234, 0.1)'} 0%, ${
                  color === 'primary' ? 'rgba(118, 75, 162, 0.1)' : 
                  color === 'success' ? 'rgba(5, 150, 105, 0.1)' : 
                  color === 'warning' ? 'rgba(217, 119, 6, 0.1)' : 
                  color === 'error' ? 'rgba(220, 38, 38, 0.1)' : 
                  color === 'info' ? 'rgba(37, 99, 235, 0.1)' : 'rgba(118, 75, 162, 0.1)'} 100%)`,
                color: `${color}.main`,
              }}
            >
              {icon}
            </Box>
          </motion.div>
        </Box>
        {onClick && (
          <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
            <IconButton size="small" sx={{ opacity: 0.7 }}>
              <Launch fontSize="small" />
            </IconButton>
          </Box>
        )}
      </CardContent>
    </Card>
  </motion.div>
);

// Color palette for charts
const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

// Widget configuration
const WIDGET_TYPES = {
  OPERATIONAL_STATS: 'operational_stats',
  FINANCIAL_OVERVIEW: 'financial_overview',
  BRANCH_PERFORMANCE: 'branch_performance',
  FLEET_UTILIZATION: 'fleet_utilization',
  REVENUE_CHART: 'revenue_chart',
  EXPENSE_BREAKDOWN: 'expense_breakdown',
  RECENT_ACTIVITY: 'recent_activity',
  ALERTS: 'alerts'
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalBranches: 0,
    activeBranches: 0,
    totalVehicles: 0,
    activeVehicles: 0,
    totalCustomers: 0,
    totalBookings: 0,
    activeBookings: 0
  });
  const [financialStats, setFinancialStats] = useState({
    todayRevenue: 0,
    monthlyRevenue: 0,
    todayExpenses: 0,
    monthlyExpenses: 0,
    todayProfit: 0,
    revenueGrowth: 0
  });
  const [branchPerformance, setBranchPerformance] = useState([]);
  const [fleetUtilization, setFleetUtilization] = useState({
    utilizationRate: 0,
    availableVehicles: 0,
    bookedVehicles: 0,
    maintenanceVehicles: 0,
    repairVehicles: 0,
    totalVehicles: 0,
    statusDistribution: []
  });
  const [revenueData, setRevenueData] = useState([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('7d');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [branches, setBranches] = useState([]);
  const [enabledWidgets, setEnabledWidgets] = useState({
    [WIDGET_TYPES.OPERATIONAL_STATS]: true,
    [WIDGET_TYPES.FINANCIAL_OVERVIEW]: true,
    [WIDGET_TYPES.BRANCH_PERFORMANCE]: true,
    [WIDGET_TYPES.FLEET_UTILIZATION]: true,
    [WIDGET_TYPES.REVENUE_CHART]: true,
    [WIDGET_TYPES.EXPENSE_BREAKDOWN]: true,
    [WIDGET_TYPES.RECENT_ACTIVITY]: true,
    [WIDGET_TYPES.ALERTS]: true
  });
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { error, success } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time updates if enabled
    let interval;
    if (realTimeEnabled) {
      interval = setInterval(() => {
        fetchDashboardData(true);
      }, 30000); // Update every 30 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timeRange, selectedBranch, realTimeEnabled]);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      else setRefreshing(true);
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      switch (timeRange) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
        default:
          startDate.setDate(startDate.getDate() - 7);
      }

      // Fetch all data using analytics service
      const [
        branchesResponse,
        dashboardStats,
        logsResponse,
        branchPerformanceData,
        fleetUtilizationData,
        revenueData,
        expenseData,
        alertsData
      ] = await Promise.all([
        branchesAPI.getAll(),
        dashboardAnalyticsService.getDashboardStats(isRefresh),
        logsAPI.getAll({ limit: 10 }),
        dashboardAnalyticsService.getBranchPerformanceData(timeRange, isRefresh),
        dashboardAnalyticsService.getFleetUtilizationData(isRefresh),
        dashboardAnalyticsService.getRevenueTrendData(timeRange, isRefresh),
        dashboardAnalyticsService.getExpenseBreakdownData(timeRange, isRefresh),
        dashboardAnalyticsService.getSystemAlerts(isRefresh)
      ]);

      const branchesData = Array.isArray(branchesResponse.data) ? branchesResponse.data : [];
      const logs = Array.isArray(logsResponse.data?.logs) ? logsResponse.data.logs : [];

      setBranches(branchesData);
      setRecentLogs(logs);
      setBranchPerformance(Array.isArray(branchPerformanceData) ? branchPerformanceData : []);
      setFleetUtilization(fleetUtilizationData || {
        utilizationRate: 0,
        availableVehicles: 0,
        bookedVehicles: 0,
        maintenanceVehicles: 0,
        repairVehicles: 0,
        totalVehicles: 0,
        statusDistribution: []
      });
      setRevenueData(Array.isArray(revenueData) ? revenueData : []);
      setExpenseBreakdown(Array.isArray(expenseData) ? expenseData : []);
      setAlerts(Array.isArray(alertsData) ? alertsData : []);

      // Update operational stats
      setStats({
        totalBranches: branchesData.length,
        activeBranches: branchesData.filter(b => b.status === 'active').length,
        totalVehicles: fleetUtilizationData?.totalVehicles || 0,
        activeVehicles: branchesData.filter(b => b.status === 'active').length,
        totalCustomers: dashboardStats?.totalCustomers || 0,
        totalBookings: dashboardStats?.totalBookings || 0,
        activeBookings: dashboardStats?.activeBookings || 0
      });

      // Update financial stats from revenue data
      if (Array.isArray(revenueData) && revenueData.length > 0) {
        const latestData = revenueData[revenueData.length - 1];
        const totalRevenue = revenueData.reduce((sum, day) => sum + (day.revenue || 0), 0);
        const totalExpenses = revenueData.reduce((sum, day) => sum + (day.expenses || 0), 0);
        
        setFinancialStats({
          todayRevenue: latestData.revenue || 0,
          monthlyRevenue: totalRevenue,
          todayExpenses: latestData.expenses || 0,
          monthlyExpenses: totalExpenses,
          todayProfit: latestData.profit || 0,
          revenueGrowth: calculateGrowthRate(latestData.revenue || 0, totalRevenue / revenueData.length)
        });
      }
      
      if (isRefresh) {
        success('Dashboard data refreshed');
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };



  const calculateGrowthRate = (current, previous) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const handleWidgetToggle = (widgetType) => {
    setEnabledWidgets(prev => ({
      ...prev,
      [widgetType]: !prev[widgetType]
    }));
  };

  const handleSaveSettings = (newSettings) => {
    setEnabledWidgets(newSettings);
    // Save to localStorage for persistence
    localStorage.setItem('dashboardWidgetSettings', JSON.stringify(newSettings));
    success('Dashboard settings saved successfully');
  };

  // Load settings from localStorage on component mount
  React.useEffect(() => {
    const savedSettings = localStorage.getItem('dashboardWidgetSettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setEnabledWidgets(parsedSettings);
      } catch (error) {
        console.warn('Error loading dashboard settings:', error);
      }
    }
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const getActionColor = (action) => {
    if (action.includes('create')) return 'success';
    if (action.includes('delete')) return 'error';
    if (action.includes('update')) return 'warning';
    return 'default';
  };

  // Widget Components
  const OperationalStatsWidget = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
          Operational Overview
        </Typography>
        <Grid container spacing={2}>
          {[
            { title: 'Total Branches', value: stats.totalBranches, icon: <Business />, color: 'primary' },
            { title: 'Active Branches', value: stats.activeBranches, icon: <Business />, color: 'success' },
            { title: 'Total Vehicles', value: stats.totalVehicles, icon: <DirectionsCar />, color: 'info' },
            { title: 'Active Vehicles', value: stats.activeVehicles, icon: <DirectionsCar />, color: 'success' },
            { title: 'Total Customers', value: stats.totalCustomers, icon: <People />, color: 'secondary' },
            { title: 'Active Bookings', value: stats.activeBookings, icon: <Analytics />, color: 'warning' }
          ].map((stat, index) => (
            <Grid item xs={6} md={4} key={stat.title}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Box sx={{ color: `${stat.color}.main`, mb: 1 }}>
                  {stat.icon}
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );

  const BranchPerformanceWidget = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
          Branch Performance Comparison
        </Typography>
        {branchPerformance && branchPerformance.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <RechartsBarChart data={branchPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <RechartsTooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="revenue" fill={COLORS[0]} name="Revenue" />
              <Bar dataKey="expenses" fill={COLORS[1]} name="Expenses" />
              <Bar dataKey="profit" fill={COLORS[2]} name="Profit" />
            </RechartsBarChart>
          </ResponsiveContainer>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              No branch performance data available
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const FleetUtilizationWidget = () => {
    const utilizationRate = fleetUtilization?.utilizationRate || 0;
    const chartData = fleetUtilization?.statusDistribution || [
      { name: 'Available', value: fleetUtilization?.availableVehicles || 0 },
      { name: 'Booked', value: fleetUtilization?.bookedVehicles || 0 },
      { name: 'Maintenance', value: fleetUtilization?.maintenanceVehicles || 0 },
      { name: 'Repair', value: fleetUtilization?.repairVehicles || 0 }
    ];

    return (
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Fleet Utilization Analytics
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box sx={{ textAlign: 'center', mb: 2 }}>
                <Typography variant="h3" color="primary" sx={{ fontWeight: 700 }}>
                  {utilizationRate.toFixed(1)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Overall Utilization Rate
                </Typography>
              </Box>
              {chartData.length > 0 && (
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPieChart>
                    <RechartsTooltip />
                    <Pie 
                      data={chartData}
                      cx="50%" 
                      cy="50%" 
                      outerRadius={60}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </RechartsPieChart>
                </ResponsiveContainer>
              )}
            </Grid>
            <Grid item xs={12} md={6}>
              {[
                { label: 'Available', value: fleetUtilization?.availableVehicles || 0, color: 'success' },
                { label: 'Booked', value: fleetUtilization?.bookedVehicles || 0, color: 'primary' },
                { label: 'Maintenance', value: fleetUtilization?.maintenanceVehicles || 0, color: 'warning' },
                { label: 'Repair', value: fleetUtilization?.repairVehicles || 0, color: 'error' }
              ].map((item, index) => (
                <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">{item.label}</Typography>
                  <Chip 
                    label={item.value} 
                    color={item.color} 
                    size="small" 
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
              ))}
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  };

  const RevenueChartWidget = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
          Revenue & Expense Trends
        </Typography>
        {revenueData && revenueData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <RechartsTooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stackId="1" 
                stroke={COLORS[0]} 
                fill={COLORS[0]} 
                name="Revenue"
              />
              <Area 
                type="monotone" 
                dataKey="expenses" 
                stackId="2" 
                stroke={COLORS[1]} 
                fill={COLORS[1]} 
                name="Expenses"
              />
              <Line 
                type="monotone" 
                dataKey="profit" 
                stroke={COLORS[2]} 
                strokeWidth={3}
                name="Profit"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              Loading revenue trend data...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const ExpenseBreakdownWidget = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
          Expense Breakdown
        </Typography>
        {expenseBreakdown && expenseBreakdown.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <RechartsTooltip formatter={(value) => formatCurrency(value)} />
              <Pie 
                data={expenseBreakdown} 
                cx="50%" 
                cy="50%" 
                outerRadius={80}
                dataKey="value"
              >
                {expenseBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">
              Loading expense breakdown data...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const AlertsWidget = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
          System Alerts
        </Typography>
        {alerts.length === 0 ? (
          <Alert severity="success">
            <AlertTitle>All Good!</AlertTitle>
            No alerts at this time.
          </Alert>
        ) : (
          alerts.map((alert, index) => (
            <Alert 
              key={index} 
              severity={alert.type} 
              sx={{ mb: 1 }}
              action={
                alert.action && (
                  <Button 
                    color="inherit" 
                    size="small" 
                    onClick={() => navigate(alert.action)}
                  >
                    View
                  </Button>
                )
              }
            >
              <AlertTitle>{alert.title}</AlertTitle>
              {alert.message}
            </Alert>
          ))
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return <LoadingSpinner message="Loading dashboard analytics..." />;
  }

  return (
    <Box>
      {/* Header with Controls */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 700,
              background: '#00020dff',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            <DashboardIcon sx={{ mr: 2, fontSize: 'inherit' }} />
            Dashboard
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                label="Time Range"
              >
                <MenuItem value="7d">Last 7 days</MenuItem>
                <MenuItem value="30d">Last 30 days</MenuItem>
                <MenuItem value="90d">Last 90 days</MenuItem>
                <MenuItem value="1y">Last year</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Branch</InputLabel>
              <Select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                label="Branch"
              >
                <MenuItem value="all">All Branches</MenuItem>
                {branches.map(branch => (
                  <MenuItem key={branch.id} value={branch.id}>
                    {branch.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <FormControlLabel
              control={
                <Switch
                  checked={realTimeEnabled}
                  onChange={(e) => setRealTimeEnabled(e.target.checked)}
                  color="primary"
                />
              }
              label="Real-time"
            />
            
            <Tooltip title="Refresh Data" arrow>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <IconButton 
                  onClick={() => fetchDashboardData(true)}
                  disabled={refreshing}
                  sx={{
                    color: '#764ba2',
                    '&:hover': {
                      color: '#667eea',
                    },
                  }}
                >
                  <motion.div
                    animate={refreshing ? { rotate: 360 } : {}}
                    transition={{ duration: 1, repeat: refreshing ? Infinity : 0, ease: "linear" }}
                  >
                    <Refresh />
                  </motion.div>
                </IconButton>
              </motion.div>
            </Tooltip>
            
            <Tooltip title="Dashboard Settings" arrow>
              <IconButton onClick={() => setSettingsOpen(true)}>
                <Settings />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </motion.div>
      
      {/* Customizable Dashboard Widgets */}
      <Grid container spacing={3}>
        {/* Operational Stats Widget */}
        {enabledWidgets[WIDGET_TYPES.OPERATIONAL_STATS] && (
          <Grid item xs={12}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <OperationalStatsWidget />
            </motion.div>
          </Grid>
        )}

        {/* Financial Overview Widget */}
        {enabledWidgets[WIDGET_TYPES.FINANCIAL_OVERVIEW] && (
          <Grid item xs={12} lg={6}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <FinancialDashboard dateRange={timeRange === '7d' ? 'week' : timeRange === '30d' ? 'month' : 'today'} />
            </motion.div>
          </Grid>
        )}

        {/* Alerts Widget */}
        {enabledWidgets[WIDGET_TYPES.ALERTS] && (
          <Grid item xs={12} lg={6}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <AlertsWidget />
            </motion.div>
          </Grid>
        )}

        {/* Branch Performance Widget */}
        {enabledWidgets[WIDGET_TYPES.BRANCH_PERFORMANCE] && (
          <Grid item xs={12} lg={8}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <BranchPerformanceWidget />
            </motion.div>
          </Grid>
        )}

        {/* Fleet Utilization Widget */}
        {enabledWidgets[WIDGET_TYPES.FLEET_UTILIZATION] && (
          <Grid item xs={12} lg={4}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <FleetUtilizationWidget />
            </motion.div>
          </Grid>
        )}

        {/* Revenue Chart Widget */}
        {enabledWidgets[WIDGET_TYPES.REVENUE_CHART] && (
          <Grid item xs={12} lg={8}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <RevenueChartWidget />
            </motion.div>
          </Grid>
        )}

        {/* Expense Breakdown Widget */}
        {enabledWidgets[WIDGET_TYPES.EXPENSE_BREAKDOWN] && (
          <Grid item xs={12} lg={4}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
            >
              <ExpenseBreakdownWidget />
            </motion.div>
          </Grid>
        )}

        {/* Recent Activity Widget */}
        {enabledWidgets[WIDGET_TYPES.RECENT_ACTIVITY] && (
          <Grid item xs={12}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.9 }}
            >
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                    Recent Activity
                  </Typography>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600 }}>Action</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>User</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <AnimatePresence>
                          {recentLogs.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                                <Typography color="text.secondary">
                                  No recent activity
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ) : (
                            recentLogs.map((log, index) => (
                              <motion.tr
                                key={log.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: index * 0.05 }}
                                component={TableRow}
                                sx={{
                                  '&:hover': {
                                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                  },
                                }}
                              >
                                <TableCell>
                                  <Chip
                                    label={log.action.replace(/_/g, ' ').toUpperCase()}
                                    color={getActionColor(log.action)}
                                    size="small"
                                    sx={{ fontWeight: 500 }}
                                  />
                                </TableCell>
                                <TableCell sx={{ fontWeight: 500 }}>
                                  {log.user_name || log.user_email}
                                </TableCell>
                                <TableCell sx={{ color: 'text.secondary' }}>
                                  {formatDate(log.created_at)}
                                </TableCell>
                              </motion.tr>
                            ))
                          )}
                        </AnimatePresence>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        )}
      </Grid>

      {/* Quick Actions Floating Button */}
      <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000 }}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Button
            variant="contained"
            startIcon={<Analytics />}
            onClick={() => navigate('/financial-reports')}
            sx={{
              background: 'linear-gradient(135deg, #ed751fff 0%, #d85a5aff 100%)',
              borderRadius: 3,
              px: 3,
              py: 1.5,
              fontWeight: 600,
              boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #d85a5aff 0%, #ed751fff 100%)',
                boxShadow: '0 12px 40px rgba(102, 126, 234, 0.4)',
              },
            }}
          >
            View Reports
          </Button>
        </motion.div>
      </Box>

      {/* Dashboard Settings Modal */}
      <DashboardSettings
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        enabledWidgets={enabledWidgets}
        onWidgetToggle={handleWidgetToggle}
        onSave={handleSaveSettings}
      />
    </Box>
  );
}