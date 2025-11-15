import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  LinearProgress,
  Chip,
  Stack,
  Divider,
  Alert
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  MonetizationOn as MonetizationOnIcon,
  Receipt as ReceiptIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';
import { financesAPI, paymentsAPI } from '../services/api';

const FinancialDashboard = ({ dateRange = 'today' }) => {
  const [financialData, setFinancialData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFinancialData();
  }, [dateRange]);

  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      
      const today = new Date().toISOString().split('T')[0];
      const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
      
      let startDate, endDate;
      
      switch (dateRange) {
        case 'today':
          startDate = endDate = today;
          break;
        case 'month':
          startDate = monthStart;
          endDate = today;
          break;
        case 'week':
          const weekStart = new Date();
          weekStart.setDate(weekStart.getDate() - 7);
          startDate = weekStart.toISOString().split('T')[0];
          endDate = today;
          break;
        default:
          startDate = endDate = today;
      }

      // Fetch income and expense data
      const [incomeResponse, expenseResponse, paymentAnalytics] = await Promise.all([
        financesAPI.getExpenses({
          type: 'income',
          startsAt: startDate,
          endsAt: endDate
        }),
        financesAPI.getExpenses({
          type: 'expense',
          startsAt: startDate,
          endsAt: endDate
        }),
        paymentsAPI.getAnalytics({
          startDate,
          endDate
        })
      ]);

      const totalRevenue = incomeResponse.data.metrics?.totalRevenue || 0;
      const totalExpenses = expenseResponse.data.metrics?.thisMonthExpense || 0;
      const netProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

      setFinancialData({
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin,
        revenueGrowth: incomeResponse.data.metrics?.revenueGrowth || 0,
        paymentAnalytics: paymentAnalytics.data,
        income: incomeResponse.data.income || [],
        expenses: expenseResponse.data.expenses || []
      });
    } catch (error) {
      console.error('Error fetching financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(2)}%`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Financial Overview
          </Typography>
          <LinearProgress />
        </CardContent>
      </Card>
    );
  }

  if (!financialData) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Financial Overview
          </Typography>
          <Alert severity="warning">
            Unable to load financial data
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Financial Overview ({dateRange})
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <MonetizationOnIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" color="success.main">
                {formatCurrency(financialData.totalRevenue)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Revenue
              </Typography>
              {financialData.revenueGrowth !== 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 1 }}>
                  {financialData.revenueGrowth > 0 ? (
                    <TrendingUpIcon color="success" fontSize="small" />
                  ) : (
                    <TrendingDownIcon color="error" fontSize="small" />
                  )}
                  <Typography 
                    variant="body2" 
                    color={financialData.revenueGrowth > 0 ? 'success.main' : 'error.main'}
                    sx={{ ml: 0.5 }}
                  >
                    {formatPercentage(Math.abs(financialData.revenueGrowth))}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <ReceiptIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h6" color="warning.main">
                {formatCurrency(financialData.totalExpenses)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Expenses
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <AnalyticsIcon 
                color={financialData.netProfit >= 0 ? 'success' : 'error'} 
                sx={{ fontSize: 40, mb: 1 }} 
              />
              <Typography 
                variant="h6" 
                color={financialData.netProfit >= 0 ? 'success.main' : 'error.main'}
              >
                {formatCurrency(financialData.netProfit)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Net Profit
              </Typography>
            </Paper>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography 
                variant="h4" 
                color={financialData.profitMargin >= 0 ? 'primary.main' : 'error.main'}
                sx={{ mb: 1 }}
              >
                {formatPercentage(financialData.profitMargin)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Profit Margin
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Revenue vs Expenses Visual */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Revenue vs Expenses
          </Typography>
          <Box sx={{ mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" color="success.main">Revenue</Typography>
              <Typography variant="body2" color="success.main">
                {formatCurrency(financialData.totalRevenue)}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={100} 
              color="success"
              sx={{ height: 8, borderRadius: 1 }}
            />
          </Box>
          
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="body2" color="warning.main">Expenses</Typography>
              <Typography variant="body2" color="warning.main">
                {formatCurrency(financialData.totalExpenses)}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={financialData.totalRevenue > 0 
                ? (financialData.totalExpenses / financialData.totalRevenue) * 100 
                : 0
              } 
              color="warning"
              sx={{ height: 8, borderRadius: 1 }}
            />
          </Box>
        </Box>

        {/* Payment Methods Breakdown */}
        {financialData.paymentAnalytics?.paymentsByType && (
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Payment Methods
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {financialData.paymentAnalytics.paymentsByType.map((item, index) => (
                <Chip
                  key={index}
                  label={`${item.type.toUpperCase()}: ${formatCurrency(item.totalAmount)}`}
                  color={item.type === 'cash' ? 'success' : 'primary'}
                  size="small"
                />
              ))}
            </Stack>
          </Box>
        )}

        {/* Status Alert */}
        <Alert 
          severity={financialData.netProfit >= 0 ? 'success' : 'error'}
          sx={{ mt: 2 }}
        >
          <Typography variant="body2">
            {financialData.netProfit >= 0 
              ? `Profitable ${dateRange} with ${formatCurrency(financialData.netProfit)} net profit`
              : `Loss ${dateRange} with ${formatCurrency(Math.abs(financialData.netProfit))} net loss`
            }
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default FinancialDashboard;