import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Paper,
  Divider, List, ListItem, ListItemText, ListItemIcon,
  CircularProgress, Alert, Chip, LinearProgress
} from '@mui/material';
import {
  TrendingUp, Person, Business, Timeline, Assessment,
  Security, Warning, CheckCircle, Error
} from '@mui/icons-material';
import { logsAPI } from '../services/api';
import { useNotification } from './NotificationProvider';

const ActivityAnalytics = ({ filters = {} }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { error } = useNotification();

  useEffect(() => {
    fetchAnalytics();
  }, [filters]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = {};
      
      if (filters.startDate) params.startDate = filters.startDate.toISOString();
      if (filters.endDate) params.endDate = filters.endDate.toISOString();
      if (filters.branchId) params.branchId = filters.branchId;

      const response = await logsAPI.getAnalytics(params);
      setAnalytics(response.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      error('Failed to load activity analytics');
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action) => {
    const actionMap = {
      CREATE: 'success',
      UPDATE: 'warning',
      DELETE: 'error',
      LOGIN: 'info',
      LOGOUT: 'info',
      VIEW: 'default',
      EXPORT: 'secondary'
    };
    return actionMap[action] || 'default';
  };

  const getSeverityColor = (severity) => {
    const severityMap = {
      LOW: 'success',
      MEDIUM: 'warning',
      HIGH: 'error',
      CRITICAL: 'error'
    };
    return severityMap[severity] || 'default';
  };

  const getSeverityIcon = (severity) => {
    const iconMap = {
      LOW: <CheckCircle color="success" />,
      MEDIUM: <Warning color="warning" />,
      HIGH: <Error color="error" />,
      CRITICAL: <Error color="error" />
    };
    return iconMap[severity] || <CheckCircle />;
  };

  const calculatePercentage = (value, total) => {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (!analytics) {
    return (
      <Alert severity="info">
        No analytics data available. Try adjusting your filters.
      </Alert>
    );
  }

  const totalActions = analytics.actionCounts.reduce((sum, item) => sum + item.count, 0);
  const totalEntities = analytics.entityCounts.reduce((sum, item) => sum + item.count, 0);
  const totalSeverities = analytics.severityCounts.reduce((sum, item) => sum + item.count, 0);

  return (
    <Grid container spacing={3}>
      {/* Summary Cards */}
      <Grid item xs={12}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <TrendingUp color="primary" />
                  <Box>
                    <Typography variant="h4" color="primary">
                      {totalActions}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Total Activities
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Assessment color="secondary" />
                  <Box>
                    <Typography variant="h4" color="secondary">
                      {analytics.entityCounts.length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Entity Types
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Person color="info" />
                  <Box>
                    <Typography variant="h4" color="info">
                      {analytics.activeUsers.length}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Active Users
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Security color="warning" />
                  <Box>
                    <Typography variant="h4" color="warning">
                      {analytics.severityCounts.find(s => s.severity === 'HIGH')?.count || 0}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      High Severity
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Grid>

      {/* Actions Distribution */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <TrendingUp />
              Actions Distribution
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {analytics.actionCounts.map((item) => {
              const percentage = calculatePercentage(item.count, totalActions);
              return (
                <Box key={item.action} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Chip 
                      label={item.action} 
                      color={getActionColor(item.action)} 
                      size="small" 
                    />
                    <Typography variant="body2" fontWeight="bold">
                      {item.count} ({percentage}%)
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={percentage} 
                    color={getActionColor(item.action)}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </Box>
              );
            })}
          </CardContent>
        </Card>
      </Grid>

      {/* Entity Activity */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <Assessment />
              Entity Activity
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {analytics.entityCounts.map((item) => {
              const percentage = calculatePercentage(item.count, totalEntities);
              return (
                <Box key={item.entity} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body2">{item.entity}</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {item.count} ({percentage}%)
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={percentage} 
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </Box>
              );
            })}
          </CardContent>
        </Card>
      </Grid>

      {/* Severity Levels */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <Security />
              Severity Distribution
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {analytics.severityCounts.map((item) => {
              const percentage = calculatePercentage(item.count, totalSeverities);
              return (
                <Box key={item.severity} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Box display="flex" alignItems="center" gap={1}>
                      {getSeverityIcon(item.severity)}
                      <Chip 
                        label={item.severity} 
                        color={getSeverityColor(item.severity)} 
                        size="small" 
                        variant="outlined" 
                      />
                    </Box>
                    <Typography variant="body2" fontWeight="bold">
                      {item.count} ({percentage}%)
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={percentage} 
                    color={getSeverityColor(item.severity)}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </Box>
              );
            })}
          </CardContent>
        </Card>
      </Grid>

      {/* Most Active Users */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
              <Person />
              Most Active Users
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List dense>
              {analytics.activeUsers.slice(0, 10).map((item, index) => (
                <ListItem key={item.userId}>
                  <ListItemIcon>
                    <Chip 
                      label={index + 1} 
                      size="small" 
                      color={index < 3 ? 'primary' : 'default'}
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.user?.name || 'Unknown User'}
                    secondary={
                      <Box>
                        <Typography variant="caption" color="textSecondary">
                          {item.user?.email}
                        </Typography>
                        <Typography variant="caption" display="block" fontWeight="bold">
                          {item.count} activities
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Daily Activity Trend */}
      {analytics.dailyActivity && analytics.dailyActivity.length > 0 && (
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
                <Timeline />
                Daily Activity Trend (Last 30 Days)
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ overflowX: 'auto' }}>
                <Box display="flex" gap={1} minWidth="800px">
                  {analytics.dailyActivity.map((item) => (
                    <Paper 
                      key={item.date} 
                      sx={{ 
                        p: 1, 
                        textAlign: 'center', 
                        minWidth: '60px',
                        backgroundColor: item.count > 0 ? 'primary.light' : 'grey.100'
                      }}
                    >
                      <Typography variant="caption" display="block">
                        {new Date(item.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {item.count}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  );
};

export default ActivityAnalytics;