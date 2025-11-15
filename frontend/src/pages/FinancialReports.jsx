import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  Divider,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Payment as PaymentIcon,
  AccountBalance as AccountBalanceIcon,
  Analytics as AnalyticsIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  DateRange as DateRangeIcon,
  MonetizationOn as MonetizationOnIcon,
  Receipt as ReceiptIcon
} from '@mui/icons-material';
import { financesAPI, paymentsAPI, dashboardAPI } from '../services/api';
import financialReportService from '../services/financialReportService';
import { useNotification } from '../components/NotificationProvider';

const FinancialReports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reportType: 'consolidated'
  });
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      
      // Use the financial report service for comprehensive data
      const reportData = await financialReportService.generateReport({
        startDate: filters.startDate,
        endDate: filters.endDate,
        reportType: filters.reportType
      });

      setReportData(reportData);
    } catch (error) {
      showNotification('Failed to fetch financial report data', 'error');
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (incomeData, expenseData) => {
    const totalRevenue = incomeData.metrics?.totalRevenue || 0;
    const totalExpenses = expenseData.metrics?.thisMonthExpense || 0;
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      profitMargin,
      revenueGrowth: incomeData.metrics?.revenueGrowth || 0
    };
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyFilters = () => {
    fetchReportData();
  };

  const downloadReport = async () => {
    try {
      setDownloadLoading(true);
      
      await financialReportService.downloadReport({
        startsAt: filters.startDate,
        endsAt: filters.endDate
      });

      showNotification('Report downloaded successfully', 'success');
    } catch (error) {
      showNotification('Failed to download report', 'error');
      console.error('Error downloading report:', error);
    } finally {
      setDownloadLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const formatPercentage = (value) => {
    const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    return `${numValue.toFixed(2)}%`;
  };

  const StatCard = ({ title, value, icon, color = 'primary', trend = null, subtitle = null }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h5" component="div" color={color === 'error' ? 'error.main' : 'text.primary'}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                {trend > 0 ? (
                  <TrendingUpIcon color="success" fontSize="small" />
                ) : (
                  <TrendingDownIcon color="error" fontSize="small" />
                )}
                <Typography 
                  variant="body2" 
                  color={trend > 0 ? 'success.main' : 'error.main'}
                  sx={{ ml: 0.5 }}
                >
                  {formatPercentage(Math.abs(trend))}
                </Typography>
              </Box>
            )}
          </Box>
          <Box sx={{ color: `${color}.main` }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading financial reports...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Financial Reports & Analytics
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Refresh Data">
            <IconButton onClick={fetchReportData} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={downloadLoading ? <CircularProgress size={20} /> : <DownloadIcon />}
            onClick={downloadReport}
            disabled={downloadLoading}
          >
            Download Report
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Report Filters
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Start Date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: <DateRangeIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="End Date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: <DateRangeIcon sx={{ mr: 1, color: 'action.active' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Report Type</InputLabel>
                <Select
                  value={filters.reportType}
                  label="Report Type"
                  onChange={(e) => handleFilterChange('reportType', e.target.value)}
                >
                  <MenuItem value="consolidated">Consolidated</MenuItem>
                  <MenuItem value="branch-wise">Branch-wise</MenuItem>
                  <MenuItem value="detailed">Detailed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="contained"
                onClick={applyFilters}
                startIcon={<AnalyticsIcon />}
                disabled={loading}
              >
                Generate Report
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {reportData && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Revenue"
                value={formatCurrency(reportData.summary?.totalRevenue || 0)}
                icon={<MonetizationOnIcon />}
                color="success"
                trend={reportData.summary?.revenueGrowth || 0}
                subtitle="Income from bookings"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Expenses"
                value={formatCurrency(reportData.summary?.totalExpenses || 0)}
                icon={<ReceiptIcon />}
                color="warning"
                subtitle="Operational costs"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Net Profit"
                value={formatCurrency(reportData.summary?.netProfit || 0)}
                icon={<TrendingUpIcon />}
                color={(reportData.summary?.netProfit || 0) >= 0 ? 'success' : 'error'}
                subtitle="Revenue - Expenses"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Profit Margin"
                value={formatPercentage(reportData.summary?.profitMargin || 0)}
                icon={<AnalyticsIcon />}
                color={(reportData.summary?.profitMargin || 0) >= 0 ? 'primary' : 'error'}
                subtitle="Net profit percentage"
              />
            </Grid>
          </Grid>

          {/* Revenue vs Expenses Chart */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Revenue vs Expenses Overview
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body1" color="success.main">Revenue</Typography>
                        <Typography variant="h6" color="success.main">
                          {formatCurrency(reportData.summary?.totalRevenue || 0)}
                        </Typography>
                      </Box>
                      <Box sx={{ 
                        width: '100%', 
                        height: 12, 
                        backgroundColor: 'grey.200', 
                        borderRadius: 1,
                        overflow: 'hidden'
                      }}>
                        <Box sx={{
                          width: '100%',
                          height: '100%',
                          backgroundColor: 'success.main'
                        }} />
                      </Box>
                    </Box>
                    
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body1" color="warning.main">Expenses</Typography>
                        <Typography variant="h6" color="warning.main">
                          {formatCurrency(reportData.summary?.totalExpenses || 0)}
                        </Typography>
                      </Box>
                      <Box sx={{ 
                        width: '100%', 
                        height: 12, 
                        backgroundColor: 'grey.200', 
                        borderRadius: 1,
                        overflow: 'hidden'
                      }}>
                        <Box sx={{
                          width: (reportData.summary?.totalRevenue || 0) > 0 
                            ? `${((reportData.summary?.totalExpenses || 0) / (reportData.summary?.totalRevenue || 1)) * 100}%`
                            : '0%',
                          height: '100%',
                          backgroundColor: 'warning.main'
                        }} />
                      </Box>
                    </Box>

                    <Alert 
                      severity={(reportData.summary?.netProfit || 0) >= 0 ? 'success' : 'error'}
                      sx={{ mt: 2 }}
                    >
                      <Typography variant="body2">
                        {(reportData.summary?.netProfit || 0) >= 0 
                          ? `Profitable period with ${formatCurrency(reportData.summary?.netProfit || 0)} net profit`
                          : `Loss period with ${formatCurrency(Math.abs(reportData.summary?.netProfit || 0))} net loss`
                        }
                      </Typography>
                    </Alert>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Financial Metrics
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Today's Profit:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatCurrency(reportData.metrics?.profitToday || 0)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Revenue Growth:</Typography>
                      <Typography 
                        variant="body2" 
                        fontWeight="bold"
                        color={(reportData.summary?.revenueGrowth || 0) >= 0 ? 'success.main' : 'error.main'}
                      >
                        {formatPercentage(reportData.summary?.revenueGrowth || 0)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Expense Ratio:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {(reportData.summary?.totalRevenue || 0) > 0 
                          ? formatPercentage(((reportData.summary?.totalExpenses || 0) / (reportData.summary?.totalRevenue || 1)) * 100)
                          : '0.00%'
                        }
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Payment Analytics Integration */}
          {reportData.paymentAnalytics && (
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Payment Methods Breakdown
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Stack spacing={2}>
                      {reportData.paymentAnalytics.paymentsByType?.map((item, index) => (
                        <Box key={index}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Chip
                                label={item.type.toUpperCase()}
                                color={item.type === 'cash' ? 'success' : 'primary'}
                                size="small"
                              />
                              <Typography variant="body2">
                                ({item.count} payments)
                              </Typography>
                            </Box>
                            <Typography variant="h6">
                              {formatCurrency(item.totalAmount)}
                            </Typography>
                          </Box>
                          <Box sx={{ 
                            width: '100%', 
                            height: 8, 
                            backgroundColor: 'grey.200', 
                            borderRadius: 1,
                            overflow: 'hidden'
                          }}>
                            <Box sx={{
                              width: `${(item.totalAmount / reportData.paymentAnalytics.totalPayments) * 100}%`,
                              height: '100%',
                              backgroundColor: item.type === 'cash' ? 'success.main' : 'primary.main'
                            }} />
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Payment Categories
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Stack spacing={2}>
                      {reportData.paymentAnalytics.paymentsByCategory?.map((item, index) => (
                        <Box key={index}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                            <Box>
                              <Typography variant="body1" fontWeight="medium">
                                {item.category}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {item.count} payments
                              </Typography>
                            </Box>
                            <Typography variant="h6">
                              {formatCurrency(item.totalAmount)}
                            </Typography>
                          </Box>
                          <Box sx={{ 
                            width: '100%', 
                            height: 8, 
                            backgroundColor: 'grey.200', 
                            borderRadius: 1,
                            overflow: 'hidden'
                          }}>
                            <Box sx={{
                              width: `${(item.totalAmount / reportData.paymentAnalytics.totalPayments) * 100}%`,
                              height: '100%',
                              backgroundColor: 'info.main'
                            }} />
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Financial Health & Recommendations */}
          {reportData.detailedAnalysis && (
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Financial Health Score
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ textAlign: 'center', mb: 2 }}>
                      <Typography variant="h2" color="primary.main">
                        {reportData.detailedAnalysis.profitabilityAnalysis.healthScore}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        out of 100
                      </Typography>
                    </Box>
                    <Alert 
                      severity={
                        reportData.detailedAnalysis.profitabilityAnalysis.healthScore >= 80 ? 'success' :
                        reportData.detailedAnalysis.profitabilityAnalysis.healthScore >= 60 ? 'warning' : 'error'
                      }
                    >
                      <Typography variant="body2">
                        {reportData.detailedAnalysis.profitabilityAnalysis.status === 'profitable' 
                          ? 'Business is performing well financially'
                          : 'Business needs attention to improve financial health'
                        }
                      </Typography>
                    </Alert>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Recommendations
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Stack spacing={2}>
                      {reportData.detailedAnalysis.profitabilityAnalysis.recommendations.map((rec, index) => (
                        <Alert key={index} severity={rec.type}>
                          <Typography variant="body2" fontWeight="bold">
                            {rec.message}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            Action: {rec.action}
                          </Typography>
                        </Alert>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Top Expense Categories */}
          {reportData.detailedAnalysis?.topExpenseCategories && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Top Expense Categories
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  {reportData.detailedAnalysis.topExpenseCategories.slice(0, 6).map((category, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="body1" fontWeight="bold">
                          {category.category}
                        </Typography>
                        <Typography variant="h6" color="error.main">
                          {formatCurrency(category.total)}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Detailed Financial Data Table */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Financial Transactions Summary
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Type</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {/* Income entries */}
                    {reportData.income?.slice(0, 10).map((item, index) => (
                      <TableRow key={`income-${index}`}>
                        <TableCell>
                          <Chip label="INCOME" color="success" size="small" />
                        </TableCell>
                        <TableCell>
                          {item.referenceNumber ? `Booking ${item.referenceNumber}` : 'Payment'}
                          {item.customerName && ` - ${item.customerName}`}
                        </TableCell>
                        <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                          +{formatCurrency(item.amount)}
                        </TableCell>
                        <TableCell>{item.type || 'Booking'}</TableCell>
                        <TableCell>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                    
                    {/* Expense entries */}
                    {reportData.expenses?.slice(0, 10).map((item, index) => (
                      <TableRow key={`expense-${index}`}>
                        <TableCell>
                          <Chip label="EXPENSE" color="error" size="small" />
                        </TableCell>
                        <TableCell>
                          {item.description}
                          {item.registrationNumber && ` - ${item.registrationNumber}`}
                        </TableCell>
                        <TableCell align="right" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                          -{formatCurrency(item.amount)}
                        </TableCell>
                        <TableCell>{item.category?.name || 'General'}</TableCell>
                        <TableCell>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                    
                    {(reportData.income?.length === 0 && reportData.expenses?.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No financial transactions found for the selected period
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              
              {(reportData.income?.length > 10 || reportData.expenses?.length > 10) && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Showing first 10 income and 10 expense entries. Download full report for complete data.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

export default FinancialReports;