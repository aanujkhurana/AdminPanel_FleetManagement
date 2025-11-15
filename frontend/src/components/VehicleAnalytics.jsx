import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, LinearProgress,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, Alert, AlertTitle
} from '@mui/material';
import {
  TrendingUp, Warning, CheckCircle, Schedule,
  DirectionsCar, Build, Assignment, AttachMoney
} from '@mui/icons-material';
import { vehiclesAPI } from '../services/api';

const VehicleAnalytics = ({ vehicleId, vehicle }) => {
  const [analytics, setAnalytics] = useState({
    utilization: {
      totalDays: 0,
      bookedDays: 0,
      utilizationRate: 0,
      revenue: 0,
      averageBookingDuration: 0
    },
    performance: {
      totalBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
      averageRating: 0,
      maintenanceFrequency: 0,
      repairFrequency: 0
    },
    costs: {
      totalMaintenanceCost: 0,
      totalRepairCost: 0,
      averageMaintenanceCost: 0,
      averageRepairCost: 0,
      profitability: 0
    },
    certificates: {
      rcStatus: 'valid',
      pollutionStatus: 'valid',
      insuranceStatus: 'valid',
      pollutionDaysLeft: 0,
      insuranceDaysLeft: 0
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (vehicleId) {
      fetchVehicleAnalytics();
    }
  }, [vehicleId]);

  const fetchVehicleAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch detailed vehicle data with bookings, maintenance, and repairs
      const response = await vehiclesAPI.getById(vehicleId);
      const vehicleData = response.data;
      
      // Calculate utilization metrics
      const utilizationMetrics = calculateUtilizationMetrics(vehicleData);
      
      // Calculate performance metrics
      const performanceMetrics = calculatePerformanceMetrics(vehicleData);
      
      // Calculate cost metrics
      const costMetrics = calculateCostMetrics(vehicleData);
      
      // Calculate certificate status
      const certificateStatus = calculateCertificateStatus(vehicleData);
      
      setAnalytics({
        utilization: utilizationMetrics,
        performance: performanceMetrics,
        costs: costMetrics,
        certificates: certificateStatus
      });
    } catch (error) {
      console.error('Error fetching vehicle analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateUtilizationMetrics = (vehicleData) => {
    const bookings = vehicleData.bookings || [];
    const createdDate = new Date(vehicleData.createdAt);
    const currentDate = new Date();
    const totalDays = Math.ceil((currentDate - createdDate) / (1000 * 60 * 60 * 24));
    
    let bookedDays = 0;
    let totalRevenue = 0;
    let totalBookingHours = 0;
    
    bookings.forEach(booking => {
      const startDate = new Date(booking.startDate);
      const endDate = new Date(booking.endDate);
      const bookingDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      const bookingHours = (endDate - startDate) / (1000 * 60 * 60);
      
      bookedDays += bookingDays;
      totalBookingHours += bookingHours;
      
      // Estimate revenue based on hourly rate and booking duration
      if (vehicleData.rate && vehicleData.rate.length > 0) {
        const hourlyRate = vehicleData.rate[0]?.rate || 0;
        totalRevenue += hourlyRate * bookingHours;
      }
    });
    
    const utilizationRate = totalDays > 0 ? (bookedDays / totalDays) * 100 : 0;
    const averageBookingDuration = bookings.length > 0 ? totalBookingHours / bookings.length : 0;
    
    return {
      totalDays,
      bookedDays,
      utilizationRate: Math.round(utilizationRate * 100) / 100,
      revenue: Math.round(totalRevenue),
      averageBookingDuration: Math.round(averageBookingDuration * 100) / 100
    };
  };

  const calculatePerformanceMetrics = (vehicleData) => {
    const bookings = vehicleData.bookings || [];
    const maintenances = vehicleData.maintenances || [];
    const repairs = vehicleData.repairs || [];
    
    const totalBookings = bookings.length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
    
    // Calculate maintenance and repair frequency (per month)
    const createdDate = new Date(vehicleData.createdAt);
    const currentDate = new Date();
    const monthsActive = Math.max(1, (currentDate - createdDate) / (1000 * 60 * 60 * 24 * 30));
    
    const maintenanceFrequency = Math.round((maintenances.length / monthsActive) * 100) / 100;
    const repairFrequency = Math.round((repairs.length / monthsActive) * 100) / 100;
    
    return {
      totalBookings,
      completedBookings,
      cancelledBookings,
      averageRating: 4.2, // Placeholder - would come from booking ratings
      maintenanceFrequency,
      repairFrequency
    };
  };

  const calculateCostMetrics = (vehicleData) => {
    const maintenances = vehicleData.maintenances || [];
    const repairs = vehicleData.repairs || [];
    
    const totalMaintenanceCost = maintenances.reduce((sum, m) => sum + (m.amount || 0), 0);
    const totalRepairCost = repairs.reduce((sum, r) => sum + (r.amount || 0), 0);
    
    const averageMaintenanceCost = maintenances.length > 0 ? totalMaintenanceCost / maintenances.length : 0;
    const averageRepairCost = repairs.length > 0 ? totalRepairCost / repairs.length : 0;
    
    // Calculate profitability (revenue - costs)
    const totalCosts = totalMaintenanceCost + totalRepairCost;
    const profitability = analytics.utilization?.revenue ? analytics.utilization.revenue - totalCosts : 0;
    
    return {
      totalMaintenanceCost: Math.round(totalMaintenanceCost),
      totalRepairCost: Math.round(totalRepairCost),
      averageMaintenanceCost: Math.round(averageMaintenanceCost),
      averageRepairCost: Math.round(averageRepairCost),
      profitability: Math.round(profitability)
    };
  };

  const calculateCertificateStatus = (vehicleData) => {
    const currentDate = new Date();
    
    const pollutionDue = vehicleData.pollutionDue ? new Date(vehicleData.pollutionDue) : null;
    const insuranceDue = vehicleData.insuranceDue ? new Date(vehicleData.insuranceDue) : null;
    
    const pollutionDaysLeft = pollutionDue ? Math.ceil((pollutionDue - currentDate) / (1000 * 60 * 60 * 24)) : null;
    const insuranceDaysLeft = insuranceDue ? Math.ceil((insuranceDue - currentDate) / (1000 * 60 * 60 * 24)) : null;
    
    const pollutionStatus = pollutionDaysLeft === null ? 'unknown' : 
                          pollutionDaysLeft < 0 ? 'expired' : 
                          pollutionDaysLeft <= 30 ? 'expiring' : 'valid';
                          
    const insuranceStatus = insuranceDaysLeft === null ? 'unknown' : 
                           insuranceDaysLeft < 0 ? 'expired' : 
                           insuranceDaysLeft <= 30 ? 'expiring' : 'valid';
    
    return {
      rcStatus: 'valid', // Placeholder - RC doesn't have expiry in current model
      pollutionStatus,
      insuranceStatus,
      pollutionDaysLeft: pollutionDaysLeft || 0,
      insuranceDaysLeft: insuranceDaysLeft || 0
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'valid': return 'success';
      case 'expiring': return 'warning';
      case 'expired': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'valid': return <CheckCircle />;
      case 'expiring': return <Schedule />;
      case 'expired': return <Warning />;
      default: return <Warning />;
    }
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography variant="h6" gutterBottom>Loading Analytics...</Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Certificate Expiry Alerts */}
      <Box mb={3}>
        {(analytics.certificates.pollutionStatus === 'expired' || 
          analytics.certificates.insuranceStatus === 'expired' ||
          analytics.certificates.pollutionStatus === 'expiring' || 
          analytics.certificates.insuranceStatus === 'expiring') && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <AlertTitle>Certificate Expiry Notifications</AlertTitle>
            {analytics.certificates.pollutionStatus === 'expired' && (
              <Typography variant="body2">• Pollution certificate has expired</Typography>
            )}
            {analytics.certificates.insuranceStatus === 'expired' && (
              <Typography variant="body2">• Insurance certificate has expired</Typography>
            )}
            {analytics.certificates.pollutionStatus === 'expiring' && (
              <Typography variant="body2">• Pollution certificate expires in {analytics.certificates.pollutionDaysLeft} days</Typography>
            )}
            {analytics.certificates.insuranceStatus === 'expiring' && (
              <Typography variant="body2">• Insurance certificate expires in {analytics.certificates.insuranceDaysLeft} days</Typography>
            )}
          </Alert>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Utilization Metrics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <TrendingUp color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Vehicle Utilization</Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Utilization Rate</Typography>
                  <Typography variant="h4" color="primary">
                    {analytics.utilization.utilizationRate}%
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={analytics.utilization.utilizationRate} 
                    sx={{ mt: 1 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Total Revenue</Typography>
                  <Typography variant="h4" color="success.main">
                    ₹{analytics.utilization.revenue.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Days Active</Typography>
                  <Typography variant="h6">{analytics.utilization.totalDays}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Days Booked</Typography>
                  <Typography variant="h6">{analytics.utilization.bookedDays}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">Avg Booking Duration</Typography>
                  <Typography variant="h6">{analytics.utilization.averageBookingDuration} hours</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Metrics */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <DirectionsCar color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Performance Metrics</Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Total Bookings</Typography>
                  <Typography variant="h4">{analytics.performance.totalBookings}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Completed</Typography>
                  <Typography variant="h4" color="success.main">
                    {analytics.performance.completedBookings}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Maintenance/Month</Typography>
                  <Typography variant="h6">{analytics.performance.maintenanceFrequency}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Repairs/Month</Typography>
                  <Typography variant="h6">{analytics.performance.repairFrequency}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost Analysis */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AttachMoney color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Cost Analysis</Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Maintenance Cost</Typography>
                  <Typography variant="h6" color="error.main">
                    ₹{analytics.costs.totalMaintenanceCost.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="textSecondary">Repair Cost</Typography>
                  <Typography variant="h6" color="error.main">
                    ₹{analytics.costs.totalRepairCost.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">Net Profitability</Typography>
                  <Typography 
                    variant="h4" 
                    color={analytics.costs.profitability >= 0 ? "success.main" : "error.main"}
                  >
                    ₹{analytics.costs.profitability.toLocaleString()}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Certificate Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Assignment color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Certificate Status</Typography>
              </Box>
              
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Certificate</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Days Left</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>RC Certificate</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(analytics.certificates.rcStatus)}
                          label={analytics.certificates.rcStatus}
                          color={getStatusColor(analytics.certificates.rcStatus)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>-</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Pollution Certificate</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(analytics.certificates.pollutionStatus)}
                          label={analytics.certificates.pollutionStatus}
                          color={getStatusColor(analytics.certificates.pollutionStatus)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {analytics.certificates.pollutionDaysLeft > 0 
                          ? analytics.certificates.pollutionDaysLeft 
                          : analytics.certificates.pollutionStatus === 'expired' ? 'Expired' : '-'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Insurance Certificate</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(analytics.certificates.insuranceStatus)}
                          label={analytics.certificates.insuranceStatus}
                          color={getStatusColor(analytics.certificates.insuranceStatus)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {analytics.certificates.insuranceDaysLeft > 0 
                          ? analytics.certificates.insuranceDaysLeft 
                          : analytics.certificates.insuranceStatus === 'expired' ? 'Expired' : '-'}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default VehicleAnalytics;