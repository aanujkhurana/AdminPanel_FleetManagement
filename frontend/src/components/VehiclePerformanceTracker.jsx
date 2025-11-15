import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, LinearProgress,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, List, ListItem, ListItemText, ListItemIcon,
  Divider, Alert
} from '@mui/material';
import {
  Build, DirectionsCar, TrendingUp, TrendingDown,
  Schedule, AttachMoney, Warning, CheckCircle,
  Timeline, Assessment
} from '@mui/icons-material';
import { vehiclesAPI } from '../services/api';

const VehiclePerformanceTracker = ({ vehicleId }) => {
  const [performanceData, setPerformanceData] = useState({
    maintenanceHistory: [],
    repairHistory: [],
    performanceMetrics: {
      maintenanceScore: 0,
      reliabilityScore: 0,
      costEfficiency: 0,
      utilizationTrend: 'stable'
    },
    recommendations: []
  });
  const [loading, setLoading] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    if (vehicleId) {
      fetchPerformanceData();
    }
  }, [vehicleId]);

  const fetchPerformanceData = async () => {
    try {
      setLoading(true);
      
      // Fetch vehicle details with maintenance and repair history
      const response = await vehiclesAPI.getById(vehicleId);
      const vehicleData = response.data;
      
      // Process maintenance history
      const maintenanceHistory = (vehicleData.maintenances || []).map(maintenance => ({
        ...maintenance,
        type: 'maintenance',
        efficiency: calculateMaintenanceEfficiency(maintenance),
        impact: assessMaintenanceImpact(maintenance)
      }));
      
      // Process repair history
      const repairHistory = (vehicleData.repairs || []).map(repair => ({
        ...repair,
        type: 'repair',
        severity: assessRepairSeverity(repair),
        recurrence: checkRepairRecurrence(repair, vehicleData.repairs)
      }));
      
      // Calculate performance metrics
      const metrics = calculatePerformanceMetrics(vehicleData, maintenanceHistory, repairHistory);
      
      // Generate recommendations
      const recommendations = generateRecommendations(vehicleData, maintenanceHistory, repairHistory, metrics);
      
      setPerformanceData({
        maintenanceHistory,
        repairHistory,
        performanceMetrics: metrics,
        recommendations
      });
    } catch (error) {
      console.error('Error fetching performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMaintenanceEfficiency = (maintenance) => {
    // Calculate efficiency based on cost vs expected maintenance cost
    const expectedCost = 2000; // Base expected maintenance cost
    const actualCost = maintenance.amount || 0;
    
    if (actualCost <= expectedCost * 0.8) return 'high';
    if (actualCost <= expectedCost * 1.2) return 'medium';
    return 'low';
  };

  const assessMaintenanceImpact = (maintenance) => {
    // Assess impact based on maintenance type and frequency
    const description = maintenance.description?.toLowerCase() || '';
    
    if (description.includes('engine') || description.includes('brake')) return 'high';
    if (description.includes('oil') || description.includes('filter')) return 'medium';
    return 'low';
  };

  const assessRepairSeverity = (repair) => {
    const cost = repair.amount || 0;
    const description = repair.description?.toLowerCase() || '';
    
    if (cost > 10000 || description.includes('engine') || description.includes('accident')) return 'high';
    if (cost > 5000 || description.includes('brake') || description.includes('transmission')) return 'medium';
    return 'low';
  };

  const checkRepairRecurrence = (repair, allRepairs) => {
    const similarRepairs = allRepairs.filter(r => 
      r.id !== repair.id && 
      r.description?.toLowerCase().includes(repair.description?.toLowerCase().split(' ')[0] || '')
    );
    return similarRepairs.length > 0;
  };

  const calculatePerformanceMetrics = (vehicleData, maintenanceHistory, repairHistory) => {
    // Maintenance Score (0-100)
    const regularMaintenanceCount = maintenanceHistory.filter(m => m.impact === 'medium' || m.impact === 'high').length;
    const totalMaintenanceNeeded = Math.max(1, Math.floor((new Date() - new Date(vehicleData.createdAt)) / (1000 * 60 * 60 * 24 * 90))); // Every 3 months
    const maintenanceScore = Math.min(100, (regularMaintenanceCount / totalMaintenanceNeeded) * 100);
    
    // Reliability Score (0-100) - based on repair frequency and severity
    const highSeverityRepairs = repairHistory.filter(r => r.severity === 'high').length;
    const totalRepairs = repairHistory.length;
    const monthsActive = Math.max(1, (new Date() - new Date(vehicleData.createdAt)) / (1000 * 60 * 60 * 24 * 30));
    const repairFrequency = totalRepairs / monthsActive;
    const reliabilityScore = Math.max(0, 100 - (repairFrequency * 20) - (highSeverityRepairs * 10));
    
    // Cost Efficiency (0-100)
    const totalMaintenanceCost = maintenanceHistory.reduce((sum, m) => sum + (m.amount || 0), 0);
    const totalRepairCost = repairHistory.reduce((sum, r) => sum + (r.amount || 0), 0);
    const totalCost = totalMaintenanceCost + totalRepairCost;
    const expectedTotalCost = monthsActive * 1500; // Expected monthly cost
    const costEfficiency = Math.max(0, 100 - ((totalCost - expectedTotalCost) / expectedTotalCost) * 100);
    
    // Utilization Trend
    const recentBookings = vehicleData.bookings?.slice(0, 5) || [];
    const utilizationTrend = recentBookings.length > 3 ? 'increasing' : 
                           recentBookings.length > 1 ? 'stable' : 'decreasing';
    
    return {
      maintenanceScore: Math.round(maintenanceScore),
      reliabilityScore: Math.round(reliabilityScore),
      costEfficiency: Math.round(costEfficiency),
      utilizationTrend
    };
  };

  const generateRecommendations = (vehicleData, maintenanceHistory, repairHistory, metrics) => {
    const recommendations = [];
    
    // Maintenance recommendations
    if (metrics.maintenanceScore < 70) {
      recommendations.push({
        type: 'maintenance',
        priority: 'high',
        title: 'Increase Preventive Maintenance',
        description: 'Vehicle needs more regular maintenance to prevent costly repairs.',
        action: 'Schedule monthly maintenance checks'
      });
    }
    
    // Reliability recommendations
    if (metrics.reliabilityScore < 60) {
      recommendations.push({
        type: 'reliability',
        priority: 'high',
        title: 'Address Reliability Issues',
        description: 'Frequent repairs indicate underlying reliability problems.',
        action: 'Conduct comprehensive vehicle inspection'
      });
    }
    
    // Cost efficiency recommendations
    if (metrics.costEfficiency < 50) {
      recommendations.push({
        type: 'cost',
        priority: 'medium',
        title: 'Optimize Maintenance Costs',
        description: 'Maintenance and repair costs are above expected levels.',
        action: 'Review maintenance procedures and vendor contracts'
      });
    }
    
    // Certificate expiry recommendations
    const pollutionDue = vehicleData.pollutionDue ? new Date(vehicleData.pollutionDue) : null;
    const insuranceDue = vehicleData.insuranceDue ? new Date(vehicleData.insuranceDue) : null;
    const currentDate = new Date();
    
    if (pollutionDue && (pollutionDue - currentDate) / (1000 * 60 * 60 * 24) <= 30) {
      recommendations.push({
        type: 'certificate',
        priority: 'high',
        title: 'Renew Pollution Certificate',
        description: 'Pollution certificate expires soon.',
        action: 'Schedule pollution certificate renewal'
      });
    }
    
    if (insuranceDue && (insuranceDue - currentDate) / (1000 * 60 * 60 * 24) <= 30) {
      recommendations.push({
        type: 'certificate',
        priority: 'high',
        title: 'Renew Insurance',
        description: 'Insurance expires soon.',
        action: 'Contact insurance provider for renewal'
      });
    }
    
    return recommendations;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'increasing': return <TrendingUp color="success" />;
      case 'decreasing': return <TrendingDown color="error" />;
      default: return <Timeline color="info" />;
    }
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography variant="h6" gutterBottom>Loading Performance Data...</Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Performance Metrics Overview */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Build sx={{ fontSize: 40, color: getScoreColor(performanceData.performanceMetrics.maintenanceScore) + '.main', mb: 1 }} />
              <Typography variant="h4" color={getScoreColor(performanceData.performanceMetrics.maintenanceScore) + '.main'}>
                {performanceData.performanceMetrics.maintenanceScore}
              </Typography>
              <Typography variant="body2" color="textSecondary">Maintenance Score</Typography>
              <LinearProgress 
                variant="determinate" 
                value={performanceData.performanceMetrics.maintenanceScore} 
                color={getScoreColor(performanceData.performanceMetrics.maintenanceScore)}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CheckCircle sx={{ fontSize: 40, color: getScoreColor(performanceData.performanceMetrics.reliabilityScore) + '.main', mb: 1 }} />
              <Typography variant="h4" color={getScoreColor(performanceData.performanceMetrics.reliabilityScore) + '.main'}>
                {performanceData.performanceMetrics.reliabilityScore}
              </Typography>
              <Typography variant="body2" color="textSecondary">Reliability Score</Typography>
              <LinearProgress 
                variant="determinate" 
                value={performanceData.performanceMetrics.reliabilityScore} 
                color={getScoreColor(performanceData.performanceMetrics.reliabilityScore)}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <AttachMoney sx={{ fontSize: 40, color: getScoreColor(performanceData.performanceMetrics.costEfficiency) + '.main', mb: 1 }} />
              <Typography variant="h4" color={getScoreColor(performanceData.performanceMetrics.costEfficiency) + '.main'}>
                {performanceData.performanceMetrics.costEfficiency}
              </Typography>
              <Typography variant="body2" color="textSecondary">Cost Efficiency</Typography>
              <LinearProgress 
                variant="determinate" 
                value={performanceData.performanceMetrics.costEfficiency} 
                color={getScoreColor(performanceData.performanceMetrics.costEfficiency)}
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              {getTrendIcon(performanceData.performanceMetrics.utilizationTrend)}
              <Typography variant="h6" sx={{ mt: 1, textTransform: 'capitalize' }}>
                {performanceData.performanceMetrics.utilizationTrend}
              </Typography>
              <Typography variant="body2" color="textSecondary">Utilization Trend</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recommendations */}
      {performanceData.recommendations.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Performance Recommendations</Typography>
            <List>
              {performanceData.recommendations.map((recommendation, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <ListItemIcon>
                      <Warning color={getPriorityColor(recommendation.priority)} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="subtitle1">{recommendation.title}</Typography>
                          <Chip 
                            label={recommendation.priority} 
                            color={getPriorityColor(recommendation.priority)}
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="textSecondary">
                            {recommendation.description}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                            Action: {recommendation.action}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < performanceData.recommendations.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* Recent Maintenance and Repair History */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Maintenance</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Cost</TableCell>
                      <TableCell>Efficiency</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {performanceData.maintenanceHistory.slice(0, 5).map((maintenance, index) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(maintenance.date).toLocaleDateString()}</TableCell>
                        <TableCell>{maintenance.description}</TableCell>
                        <TableCell>₹{(maintenance.amount || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip 
                            label={maintenance.efficiency} 
                            color={maintenance.efficiency === 'high' ? 'success' : 
                                   maintenance.efficiency === 'medium' ? 'warning' : 'error'}
                            size="small"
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
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Repairs</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Cost</TableCell>
                      <TableCell>Severity</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {performanceData.repairHistory.slice(0, 5).map((repair, index) => (
                      <TableRow key={index}>
                        <TableCell>{new Date(repair.date).toLocaleDateString()}</TableCell>
                        <TableCell>{repair.description}</TableCell>
                        <TableCell>₹{(repair.amount || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip 
                            label={repair.severity} 
                            color={repair.severity === 'high' ? 'error' : 
                                   repair.severity === 'medium' ? 'warning' : 'success'}
                            size="small"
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
    </Box>
  );
};

export default VehiclePerformanceTracker;