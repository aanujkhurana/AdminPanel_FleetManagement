import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Select,
  MenuItem, FormControl, InputLabel, CircularProgress,
  Chip, LinearProgress
} from '@mui/material';
import {
  TrendingUp, TrendingDown, DirectionsCar, People,
  AttachMoney, Receipt, Assessment, Schedule
} from '@mui/icons-material';
import { branchesAPI } from '../services/api';
import { useNotification } from './NotificationProvider';

const MetricCard = ({ title, value, change, changeType, icon, color = 'primary' }) => {
  const IconComponent = icon;
  const isPositive = changeType === 'positive';
  
  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
            {change !== undefined && (
              <Box display="flex" alignItems="center" mt={1}>
                {isPositive ? (
                  <TrendingUp sx={{ color: 'success.main', mr: 0.5 }} />
                ) : (
                  <TrendingDown sx={{ color: 'error.main', mr: 0.5 }} />
                )}
                <Typography
                  variant="body2"
                  color={isPositive ? 'success.main' : 'error.main'}
                >
                  {change}%
                </Typography>
              </Box>
            )}
          </Box>
          <IconComponent sx={{ fontSize: 40, color: `${color}.main` }} />
        </Box>
      </CardContent>
    </Card>
  );
};

const UtilizationCard = ({ title, percentage, details }) => (
  <Card>
    <CardContent>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Box mb={2}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="body2" color="textSecondary">
            Utilization Rate
          </Typography>
          <Typography variant="body2" fontWeight="bold">
            {percentage.toFixed(1)}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={percentage}
          sx={{
            height: 8,
            borderRadius: 4,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              backgroundColor: percentage > 70 ? 'success.main' : percentage > 40 ? 'warning.main' : 'error.main'
            }
          }}
        />
      </Box>
      {details && (
        <Box>
          {details.map((detail, index) => (
            <Box key={index} display="flex" justifyContent="space-between" mb={0.5}>
              <Typography variant="body2" color="textSecondary">
                {detail.label}
              </Typography>
              <Typography variant="body2">
                {detail.value}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </CardContent>
  </Card>
);

export default function BranchAnalytics({ branchId }) {
  const [analytics, setAnalytics] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');
  const { error } = useNotification();

  useEffect(() => {
    if (branchId) {
      fetchAnalytics();
    }
  }, [branchId, period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [analyticsResponse, performanceResponse] = await Promise.all([
        branchesAPI.getById(branchId),
        branchesAPI.getPerformance(branchId, period)
      ]);
      
      setAnalytics(analyticsResponse.data.analytics);
      setPerformance(performanceResponse.data);
    } catch (err) {
      console.error('Error fetching branch analytics:', err);
      error('Failed to load branch analytics');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress />
      </Box>
    );
  }

  if (!analytics || !performance) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="textSecondary">
          No analytics data available
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">
          Branch Performance Analytics
        </Typography>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Period</InputLabel>
          <Select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            label="Period"
          >
            <MenuItem value="7">Last 7 days</MenuItem>
            <MenuItem value="30">Last 30 days</MenuItem>
            <MenuItem value="90">Last 3 months</MenuItem>
            <MenuItem value="365">Last year</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Bookings"
            value={performance.bookingsThisPeriod}
            icon={Schedule}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Revenue"
            value={formatCurrency(performance.revenueThisPeriod)}
            icon={AttachMoney}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Expenses"
            value={formatCurrency(performance.expensesThisPeriod)}
            icon={Receipt}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Net Profit"
            value={formatCurrency(performance.netProfitThisPeriod)}
            changeType={performance.netProfitThisPeriod >= 0 ? 'positive' : 'negative'}
            icon={TrendingUp}
            color={performance.netProfitThisPeriod >= 0 ? 'success' : 'error'}
          />
        </Grid>
      </Grid>

      {/* Overall Statistics */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Vehicles"
            value={analytics.vehicleCount}
            icon={DirectionsCar}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Team Members"
            value={analytics.memberCount}
            icon={People}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Bookings"
            value={analytics.activeBookings}
            icon={Assessment}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="All-time Revenue"
            value={formatCurrency(analytics.totalRevenue)}
            icon={AttachMoney}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Utilization Metrics */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <UtilizationCard
            title="Vehicle Utilization"
            percentage={performance.vehicleUtilization}
            details={[
              { label: 'Total Vehicles', value: analytics.vehicleCount },
              { label: 'Active Bookings', value: analytics.activeBookings },
              { label: 'Available Vehicles', value: analytics.vehicleCount - analytics.activeBookings }
            ]}
          />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Financial Overview
              </Typography>
              
              <Box mb={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2" color="textSecondary">
                    Profit Margin
                  </Typography>
                  <Chip
                    label={`${((performance.netProfitThisPeriod / performance.revenueThisPeriod) * 100 || 0).toFixed(1)}%`}
                    color={performance.netProfitThisPeriod >= 0 ? 'success' : 'error'}
                    size="small"
                  />
                </Box>
                
                <LinearProgress
                  variant="determinate"
                  value={Math.min(Math.abs((performance.netProfitThisPeriod / performance.revenueThisPeriod) * 100 || 0), 100)}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: performance.netProfitThisPeriod >= 0 ? 'success.main' : 'error.main'
                    }
                  }}
                />
              </Box>

              <Box>
                <Box display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="body2" color="textSecondary">
                    Revenue ({period} days)
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">
                    {formatCurrency(performance.revenueThisPeriod)}
                  </Typography>
                </Box>
                
                <Box display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="body2" color="textSecondary">
                    Expenses ({period} days)
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="error.main">
                    {formatCurrency(performance.expensesThisPeriod)}
                  </Typography>
                </Box>
                
                <Box display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="body2" color="textSecondary">
                    All-time Total Revenue
                  </Typography>
                  <Typography variant="body2">
                    {formatCurrency(analytics.totalRevenue)}
                  </Typography>
                </Box>
                
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="textSecondary">
                    All-time Total Expenses
                  </Typography>
                  <Typography variant="body2">
                    {formatCurrency(analytics.totalExpenses)}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}