import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  TrendingUp,
  TrendingDown,
  Send,
  CheckCircle,
  Error,
  Schedule,
  MonetizationOn
} from '@mui/icons-material';

export default function SMSAnalytics() {
  const [dateRange, setDateRange] = useState('30');
  const [analyticsData, setAnalyticsData] = useState({
    totalSent: 0,
    delivered: 0,
    failed: 0,
    pending: 0,
    totalCost: 0,
    deliveryRate: 0,
    recentCampaigns: []
  });

  // Mock data for demonstration
  useEffect(() => {
    // In a real implementation, this would fetch from the API
    setAnalyticsData({
      totalSent: 1250,
      delivered: 1180,
      failed: 45,
      pending: 25,
      totalCost: 125.50,
      deliveryRate: 94.4,
      recentCampaigns: [
        {
          id: 1,
          name: 'Welcome Campaign',
          date: '2024-01-15',
          recipients: 150,
          delivered: 145,
          failed: 5,
          cost: 15.00,
          deliveryRate: 96.7
        },
        {
          id: 2,
          name: 'Discount Offer',
          date: '2024-01-10',
          recipients: 300,
          delivered: 285,
          failed: 15,
          cost: 30.00,
          deliveryRate: 95.0
        },
        {
          id: 3,
          name: 'Booking Reminder',
          date: '2024-01-05',
          recipients: 200,
          delivered: 190,
          failed: 10,
          cost: 20.00,
          deliveryRate: 95.0
        }
      ]
    });
  }, [dateRange]);

  const StatCard = ({ title, value, icon, color = 'primary', trend, subtitle }) => (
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
          {typeof value === 'number' && title.includes('Cost') 
            ? `₹${value.toFixed(2)}` 
            : typeof value === 'number' && title.includes('Rate')
            ? `${value}%`
            : value.toLocaleString()
          }
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
        {trend && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
            {trend > 0 ? (
              <TrendingUp sx={{ color: 'success.main', mr: 0.5 }} />
            ) : (
              <TrendingDown sx={{ color: 'error.main', mr: 0.5 }} />
            )}
            <Typography 
              variant="body2" 
              color={trend > 0 ? 'success.main' : 'error.main'}
            >
              {Math.abs(trend)}% from last period
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const getStatusColor = (deliveryRate) => {
    if (deliveryRate >= 95) return 'success';
    if (deliveryRate >= 90) return 'warning';
    return 'error';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle sx={{ color: 'success.main' }} />;
      case 'failed':
        return <Error sx={{ color: 'error.main' }} />;
      case 'pending':
        return <Schedule sx={{ color: 'warning.main' }} />;
      default:
        return <Send />;
    }
  };

  return (
    <Box>
      {/* Date Range Filter */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Time Period</InputLabel>
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            label="Time Period"
          >
            <MenuItem value="7">Last 7 days</MenuItem>
            <MenuItem value="30">Last 30 days</MenuItem>
            <MenuItem value="90">Last 90 days</MenuItem>
            <MenuItem value="365">Last year</MenuItem>
          </Select>
        </FormControl>
        <Typography variant="body2" color="text.secondary">
          Analytics for the selected time period
        </Typography>
      </Box>

      {/* Overview Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Sent"
            value={analyticsData.totalSent}
            icon={<Send />}
            color="primary"
            trend={12}
            subtitle="SMS messages sent"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Delivered"
            value={analyticsData.delivered}
            icon={<CheckCircle />}
            color="success"
            trend={8}
            subtitle="Successfully delivered"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Failed"
            value={analyticsData.failed}
            icon={<Error />}
            color="error"
            trend={-15}
            subtitle="Delivery failures"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Cost"
            value={analyticsData.totalCost}
            icon={<MonetizationOn />}
            color="warning"
            trend={5}
            subtitle="SMS expenses"
          />
        </Grid>
      </Grid>

      {/* Delivery Rate Overview */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Delivery Performance
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Overall Delivery Rate</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {analyticsData.deliveryRate}%
                </Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={analyticsData.deliveryRate} 
                sx={{ height: 8, borderRadius: 4 }}
                color={getStatusColor(analyticsData.deliveryRate)}
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Chip 
                label={`${analyticsData.delivered} Delivered`}
                color="success"
                size="small"
              />
              <Chip 
                label={`${analyticsData.failed} Failed`}
                color="error"
                size="small"
              />
              <Chip 
                label={`${analyticsData.pending} Pending`}
                color="warning"
                size="small"
              />
            </Box>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Performance Insights:</strong><br/>
                • Delivery rate is {analyticsData.deliveryRate >= 95 ? 'excellent' : analyticsData.deliveryRate >= 90 ? 'good' : 'needs improvement'}<br/>
                • Average cost per SMS: ₹{(analyticsData.totalCost / analyticsData.totalSent).toFixed(2)}<br/>
                • Peak delivery time: 10 AM - 6 PM
              </Typography>
            </Alert>
          </Grid>
        </Grid>
      </Paper>

      {/* Recent Campaigns */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Recent Campaigns
        </Typography>
        
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Campaign Name</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Recipients</TableCell>
                <TableCell align="right">Delivered</TableCell>
                <TableCell align="right">Failed</TableCell>
                <TableCell align="right">Delivery Rate</TableCell>
                <TableCell align="right">Cost</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {analyticsData.recentCampaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {campaign.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {new Date(campaign.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    {campaign.recipients.toLocaleString()}
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                      <CheckCircle sx={{ color: 'success.main', mr: 0.5, fontSize: 16 }} />
                      {campaign.delivered}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                      <Error sx={{ color: 'error.main', mr: 0.5, fontSize: 16 }} />
                      {campaign.failed}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Chip
                      label={`${campaign.deliveryRate}%`}
                      color={getStatusColor(campaign.deliveryRate)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    ₹{campaign.cost.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label="Completed"
                      color="success"
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {analyticsData.recentCampaigns.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No campaigns found for the selected period
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}