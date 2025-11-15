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
  Chip,
  Alert,
  Divider,
  Stack,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  AccountBalance as AccountBalanceIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { paymentsAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';
import { useNavigate } from 'react-router-dom';

const PaymentReconciliation = () => {
  const [reconciliation, setReconciliation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    fetchReconciliation();
  }, []);

  const fetchReconciliation = async () => {
    try {
      setLoading(true);
      const params = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== '')
      );
      
      const response = await paymentsAPI.getReconciliation(params);
      setReconciliation(response.data);
    } catch (error) {
      showNotification('Failed to fetch reconciliation data', 'error');
      console.error('Error fetching reconciliation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyFilters = () => {
    fetchReconciliation();
  };

  const exportReconciliation = () => {
    if (!reconciliation) return;
    
    // Create CSV content
    const headers = ['Payment ID', 'Booking Reference', 'Customer', 'Phone', 'Amount', 'Type', 'Category', 'Reference', 'Date'];
    const csvContent = [
      headers.join(','),
      ...reconciliation.payments.map(payment => [
        payment.id,
        payment.Booking?.referenceNumber || '',
        payment.Booking?.Customer?.name || '',
        payment.Booking?.Customer?.phoneNumber || '',
        payment.amount,
        payment.type,
        payment.IncomeCategory?.name || '',
        payment.referenceNumber || '',
        new Date(payment.createdAt).toLocaleDateString()
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-reconciliation-${filters.startDate}-to-${filters.endDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('Reconciliation report exported successfully', 'success');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentTypeColor = (type) => {
    switch (type) {
      case 'cash': return 'success';
      case 'online': return 'primary';
      default: return 'default';
    }
  };

  const getReconciliationStatus = () => {
    if (!reconciliation) return null;
    
    const { totalExpected, totalReceived, pendingAmount } = reconciliation;
    
    if (pendingAmount <= 0) {
      return {
        status: 'balanced',
        color: 'success',
        icon: <CheckCircleIcon />,
        message: 'All payments are reconciled'
      };
    } else if (pendingAmount > 0) {
      return {
        status: 'pending',
        color: 'warning',
        icon: <WarningIcon />,
        message: `${formatCurrency(pendingAmount)} pending collection`
      };
    }
  };

  const StatCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h5" component="div">
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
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
      <Box sx={{ p: 3 }}>
        <Typography>Loading reconciliation data...</Typography>
      </Box>
    );
  }

  const reconciliationStatus = getReconciliationStatus();

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/payments')}
            sx={{ mr: 2 }}
          >
            Back to Payments
          </Button>
          <Typography variant="h4" component="h1">
            Payment Reconciliation
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Refresh Data">
            <IconButton onClick={fetchReconciliation}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportReconciliation}
            disabled={!reconciliation}
          >
            Export Report
          </Button>
        </Stack>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Date Range
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Start Date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="End Date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Button
                fullWidth
                variant="contained"
                onClick={applyFilters}
                startIcon={<RefreshIcon />}
              >
                Update Report
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {reconciliation && (
        <>
          {/* Reconciliation Status Alert */}
          {reconciliationStatus && (
            <Alert 
              severity={reconciliationStatus.color} 
              icon={reconciliationStatus.icon}
              sx={{ mb: 3 }}
            >
              <Typography variant="body1">
                {reconciliationStatus.message}
              </Typography>
            </Alert>
          )}

          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Expected Amount"
                value={formatCurrency(reconciliation.totalExpected)}
                icon={<AccountBalanceIcon />}
                color="info"
                subtitle="Total booking amounts"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Received Amount"
                value={formatCurrency(reconciliation.totalReceived)}
                icon={<TrendingUpIcon />}
                color="success"
                subtitle="Total payments collected"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Pending Amount"
                value={formatCurrency(reconciliation.pendingAmount)}
                icon={<WarningIcon />}
                color={reconciliation.pendingAmount > 0 ? "warning" : "success"}
                subtitle="Outstanding collections"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Collection Rate"
                value={`${((reconciliation.totalReceived / reconciliation.totalExpected) * 100).toFixed(1)}%`}
                icon={<CheckCircleIcon />}
                color="primary"
                subtitle="Payment efficiency"
              />
            </Grid>
          </Grid>

          {/* Payment Method Summary */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Payment Method Summary
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="success.main">
                          {reconciliation.summary.cashPayments}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Cash Payments
                        </Typography>
                        <Typography variant="h6" color="success.main">
                          {formatCurrency(reconciliation.summary.cashAmount)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="primary.main">
                          {reconciliation.summary.onlinePayments}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Online Payments
                        </Typography>
                        <Typography variant="h6" color="primary.main">
                          {formatCurrency(reconciliation.summary.onlineAmount)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Reconciliation Metrics
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Total Payments:</Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {reconciliation.summary.totalPayments}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Average Payment:</Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {formatCurrency(reconciliation.totalReceived / reconciliation.summary.totalPayments)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Cash Percentage:</Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {((reconciliation.summary.cashAmount / reconciliation.totalReceived) * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Online Percentage:</Typography>
                      <Typography variant="body1" fontWeight="medium">
                        {((reconciliation.summary.onlineAmount / reconciliation.totalReceived) * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Detailed Payment List */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Payment Details ({reconciliation.payments.length} payments)
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Payment ID</TableCell>
                      <TableCell>Booking</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Reference</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reconciliation.payments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} align="center">
                          No payments found for the selected date range
                        </TableCell>
                      </TableRow>
                    ) : (
                      reconciliation.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>#{payment.id}</TableCell>
                          <TableCell>
                            {payment.Booking?.referenceNumber || 'N/A'}
                          </TableCell>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {payment.Booking?.Customer?.name || 'N/A'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {payment.Booking?.Customer?.phoneNumber || 'N/A'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              {formatCurrency(payment.amount)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={payment.type.toUpperCase()}
                              color={getPaymentTypeColor(payment.type)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            {payment.IncomeCategory?.name || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {payment.referenceNumber || '-'}
                          </TableCell>
                          <TableCell>
                            {formatDate(payment.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label="RECONCILED"
                              color="success"
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

export default PaymentReconciliation;