import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, LinearProgress,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, Button, FormControl, InputLabel, Select,
  MenuItem, TextField
} from '@mui/material';
import {
  TrendingUp, TrendingDown, Timeline, DirectionsCar,
  AttachMoney, Schedule, Assessment
} from '@mui/icons-material';
import { vehiclesAPI } from '../services/api';

const VehicleUtilizationMetrics = ({ vehicleId = null, showAll = false }) => {
  const [utilizationData, setUtilizationData] = useState({
    overall: {
      totalVehicles: 0,
      averageUtilization: 0,
      totalRevenue: 0,
      topPerformers: [],
      underPerformers: []
    },
    individual: null
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // days
  const [sortBy, setSortBy] = useState('utilization');

  useEffect(() => {
    fetchUtilizationData();
  }, [vehicleId, timeRange, sortBy]);

  const fetchUtilizationData = async () => {
    try {
      setLoading(true);
      
      if (vehicleId) {
        // Fetch individual vehicle utilization
        const response = await vehiclesAPI.getById(vehicleId);
        const vehicleData = response.data;
        const individualMetrics = calculateIndividualUtilization(vehicleData);
        setUtilizationData(prev => ({ ...prev, individual: individualMetrics }));
      } else {
        // Fetch all vehicles utilization
        const response = await vehiclesAPI.getAll({ limit: 1000 });
        const vehicles = response.data.vehicles || [];
        const overallMetrics = calculateOverallUtilization(vehicles);
        setUtilizationData(prev => ({ ...prev, overall: overallMetrics }));
      }
    } catch (error) {
      console.error('Error fetching utilization data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateIndividualUtilization = (vehicleData) => {
    const bookings = vehicleData.bookings || [];
    const createdDate = new Date(vehicleData.createdAt);
    const currentDate = new Date();
    const daysRange = parseInt(timeRange);
    const startDate = new Date();
    startDate.setDate(currentDate.getDate() - daysRange);
    
    // Filter bookings within time range
    const recentBookings = bookings.filter(booking => {
      const bookingDate = new Date(booking.startDate);
      return bookingDate >= startDate && bookingDate <= currentDate;
    });
    
    // Calculate metrics
    let totalBookedHours = 0;
    let totalRevenue = 0;
    const dailyUtilization = {};
    
    recentBookings.forEach(booking => {
      const startDate = new Date(booking.startDate);
      const endDate = new Date(booking.endDate);
      const bookingHours = (endDate - startDate) / (1000 * 60 * 60);
      const day = startDate.toDateString();
      
      totalBookedHours += bookingHours;
      
      // Estimate revenue
      if (vehicleData.rate && vehicleData.rate.length > 0) {
        const hourlyRate = vehicleData.rate[0]?.rate || 0;
        totalRevenue += hourlyRate * bookingHours;
      }
      
      // Track daily utilization
      if (!dailyUtilization[day]) {
        dailyUtilization[day] = 0;
      }
      dailyUtilization[day] += bookingHours;
    });
    
    const totalPossibleHours = daysRange * 24; // Assuming 24 hours availability per day
    const utilizationRate = (totalBookedHours / totalPossibleHours) * 100;
    const averageBookingDuration = recentBookings.length > 0 ? totalBookedHours / recentBookings.length : 0;
    const bookingsPerDay = recentBookings.length / daysRange;
    
    // Calculate trend
    const firstHalfBookings = recentBookings.filter(b => {
      const bookingDate = new Date(b.startDate);
      const midPoint = new Date(startDate.getTime() + (currentDate.getTime() - startDate.getTime()) / 2);
      return bookingDate < midPoint;
    }).length;
    
    const secondHalfBookings = recentBookings.length - firstHalfBookings;
    const trend = secondHalfBookings > firstHalfBookings ? 'increasing' : 
                  secondHalfBookings < firstHalfBookings ? 'decreasing' : 'stable';
    
    return {
      utilizationRate: Math.round(utilizationRate * 100) / 100,
      totalBookings: recentBookings.length,
      totalBookedHours: Math.round(totalBookedHours * 100) / 100,
      totalRevenue: Math.round(totalRevenue),
      averageBookingDuration: Math.round(averageBookingDuration * 100) / 100,
      bookingsPerDay: Math.round(bookingsPerDay * 100) / 100,
      trend,
      dailyUtilization: Object.entries(dailyUtilization).map(([date, hours]) => ({
        date,
        hours: Math.round(hours * 100) / 100,
        utilization: Math.round((hours / 24) * 10000) / 100
      }))
    };
  };

  const calculateOverallUtilization = (vehicles) => {
    const daysRange = parseInt(timeRange);
    const currentDate = new Date();
    const startDate = new Date();
    startDate.setDate(currentDate.getDate() - daysRange);
    
    const vehicleMetrics = vehicles.map(vehicle => {
      // For overall calculation, we'll use simplified metrics since we don't have detailed booking data
      const totalBookings = vehicle.total_bookings || 0;
      const createdDate = new Date(vehicle.createdAt);
      const vehicleAge = Math.max(1, (currentDate - createdDate) / (1000 * 60 * 60 * 24));
      const utilizationRate = Math.min(100, (totalBookings / vehicleAge) * 10); // Simplified calculation
      
      return {
        id: vehicle.id,
        registrationNumber: vehicle.registrationNumber,
        model: vehicle.VehicleModel?.model || 'Unknown',
        totalBookings,
        utilizationRate: Math.round(utilizationRate * 100) / 100,
        status: vehicle.statusLabel || 'Available',
        estimatedRevenue: totalBookings * 500 // Simplified revenue estimation
      };
    });
    
    // Sort vehicles based on selected criteria
    vehicleMetrics.sort((a, b) => {
      switch (sortBy) {
        case 'utilization':
          return b.utilizationRate - a.utilizationRate;
        case 'bookings':
          return b.totalBookings - a.totalBookings;
        case 'revenue':
          return b.estimatedRevenue - a.estimatedRevenue;
        default:
          return b.utilizationRate - a.utilizationRate;
      }
    });
    
    const totalVehicles = vehicles.length;
    const averageUtilization = vehicleMetrics.reduce((sum, v) => sum + v.utilizationRate, 0) / totalVehicles;
    const totalRevenue = vehicleMetrics.reduce((sum, v) => sum + v.estimatedRevenue, 0);
    const topPerformers = vehicleMetrics.slice(0, 5);
    const underPerformers = vehicleMetrics.slice(-5).reverse();
    
    return {
      totalVehicles,
      averageUtilization: Math.round(averageUtilization * 100) / 100,
      totalRevenue: Math.round(totalRevenue),
      topPerformers,
      underPerformers,
      allVehicles: vehicleMetrics
    };
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing': return <TrendingUp color="success" />;
      case 'decreasing': return <TrendingDown color="error" />;
      default: return <Timeline color="info" />;
    }
  };

  const getUtilizationColor = (rate) => {
    if (rate >= 70) return 'success';
    if (rate >= 40) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography variant="h6" gutterBottom>Loading Utilization Data...</Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Controls */}
      <Box display="flex" gap={2} mb={3}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Time Range</InputLabel>
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            label="Time Range"
          >
            <MenuItem value="7">Last 7 days</MenuItem>
            <MenuItem value="30">Last 30 days</MenuItem>
            <MenuItem value="90">Last 90 days</MenuItem>
            <MenuItem value="365">Last year</MenuItem>
          </Select>
        </FormControl>
        
        {!vehicleId && (
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="utilization">Utilization</MenuItem>
              <MenuItem value="bookings">Bookings</MenuItem>
              <MenuItem value="revenue">Revenue</MenuItem>
            </Select>
          </FormControl>
        )}
      </Box>

      {/* Individual Vehicle Metrics */}
      {vehicleId && utilizationData.individual && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h3" color={getUtilizationColor(utilizationData.individual.utilizationRate) + '.main'}>
                  {utilizationData.individual.utilizationRate}%
                </Typography>
                <Typography variant="body2" color="textSecondary">Utilization Rate</Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={utilizationData.individual.utilizationRate} 
                  color={getUtilizationColor(utilizationData.individual.utilizationRate)}
                  sx={{ mt: 1 }}
                />
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <DirectionsCar sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h4">{utilizationData.individual.totalBookings}</Typography>
                <Typography variant="body2" color="textSecondary">Total Bookings</Typography>
                <Typography variant="caption" color="textSecondary">
                  {utilizationData.individual.bookingsPerDay}/day avg
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AttachMoney sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="h4">₹{utilizationData.individual.totalRevenue.toLocaleString()}</Typography>
                <Typography variant="body2" color="textSecondary">Total Revenue</Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                {getTrendIcon(utilizationData.individual.trend)}
                <Typography variant="h6" sx={{ mt: 1, textTransform: 'capitalize' }}>
                  {utilizationData.individual.trend}
                </Typography>
                <Typography variant="body2" color="textSecondary">Trend</Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Daily Utilization</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Hours Booked</TableCell>
                        <TableCell>Utilization %</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {utilizationData.individual.dailyUtilization.slice(0, 10).map((day, index) => (
                        <TableRow key={index}>
                          <TableCell>{new Date(day.date).toLocaleDateString()}</TableCell>
                          <TableCell>{day.hours}</TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center">
                              <Typography variant="body2" sx={{ mr: 1 }}>
                                {day.utilization}%
                              </Typography>
                              <LinearProgress 
                                variant="determinate" 
                                value={day.utilization} 
                                sx={{ flexGrow: 1, height: 4 }}
                                color={getUtilizationColor(day.utilization)}
                              />
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Overall Fleet Metrics */}
      {!vehicleId && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Assessment sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h3" color="primary.main">
                  {utilizationData.overall.averageUtilization}%
                </Typography>
                <Typography variant="body2" color="textSecondary">Average Utilization</Typography>
                <Typography variant="caption" color="textSecondary">
                  Across {utilizationData.overall.totalVehicles} vehicles
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <AttachMoney sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                <Typography variant="h3" color="success.main">
                  ₹{utilizationData.overall.totalRevenue.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">Total Revenue</Typography>
                <Typography variant="caption" color="textSecondary">
                  Last {timeRange} days
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <DirectionsCar sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                <Typography variant="h3" color="info.main">
                  {utilizationData.overall.totalVehicles}
                </Typography>
                <Typography variant="body2" color="textSecondary">Total Vehicles</Typography>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Top Performers */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Top Performers</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Vehicle</TableCell>
                        <TableCell>Utilization</TableCell>
                        <TableCell>Bookings</TableCell>
                        <TableCell>Revenue</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {utilizationData.overall.topPerformers.map((vehicle, index) => (
                        <TableRow key={vehicle.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {vehicle.registrationNumber}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {vehicle.model}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={`${vehicle.utilizationRate}%`}
                              color={getUtilizationColor(vehicle.utilizationRate)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{vehicle.totalBookings}</TableCell>
                          <TableCell>₹{vehicle.estimatedRevenue.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
          
          {/* Under Performers */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Needs Attention</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Vehicle</TableCell>
                        <TableCell>Utilization</TableCell>
                        <TableCell>Bookings</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {utilizationData.overall.underPerformers.map((vehicle, index) => (
                        <TableRow key={vehicle.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {vehicle.registrationNumber}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                {vehicle.model}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={`${vehicle.utilizationRate}%`}
                              color={getUtilizationColor(vehicle.utilizationRate)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{vehicle.totalBookings}</TableCell>
                          <TableCell>
                            <Chip 
                              label={vehicle.status}
                              size="small"
                              color={vehicle.status === 'Available' ? 'default' : 'warning'}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default VehicleUtilizationMetrics;