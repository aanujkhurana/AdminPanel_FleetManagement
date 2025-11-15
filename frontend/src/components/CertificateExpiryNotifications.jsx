import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, List, ListItem,
  ListItemIcon, ListItemText, Chip, Alert, AlertTitle,
  Button, Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, IconButton, Tooltip
} from '@mui/material';
import {
  Warning, Schedule, CheckCircle, Visibility,
  Notifications, NotificationsActive
} from '@mui/icons-material';
import { vehiclesAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const CertificateExpiryNotifications = ({ showAll = false }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCertificateStatus();
  }, []);

  const fetchCertificateStatus = async () => {
    try {
      setLoading(true);
      
      // Fetch all vehicles to check certificate status
      const response = await vehiclesAPI.getAll({ limit: 1000 }); // Get all vehicles
      const vehicles = response.data.vehicles || [];
      
      const currentDate = new Date();
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(currentDate.getDate() + 30);
      
      const certificateNotifications = [];
      
      vehicles.forEach(vehicle => {
        // Check pollution certificate
        if (vehicle.pollutionDue) {
          const pollutionDue = new Date(vehicle.pollutionDue);
          const daysLeft = Math.ceil((pollutionDue - currentDate) / (1000 * 60 * 60 * 24));
          
          if (daysLeft < 0) {
            certificateNotifications.push({
              vehicleId: vehicle.id,
              vehicleModel: vehicle.VehicleModel?.model || 'Unknown Model',
              registrationNumber: vehicle.registrationNumber,
              certificateType: 'Pollution',
              status: 'expired',
              daysLeft: Math.abs(daysLeft),
              dueDate: vehicle.pollutionDue,
              severity: 'error',
              priority: 1
            });
          } else if (daysLeft <= 30) {
            certificateNotifications.push({
              vehicleId: vehicle.id,
              vehicleModel: vehicle.VehicleModel?.model || 'Unknown Model',
              registrationNumber: vehicle.registrationNumber,
              certificateType: 'Pollution',
              status: 'expiring',
              daysLeft: daysLeft,
              dueDate: vehicle.pollutionDue,
              severity: 'warning',
              priority: 2
            });
          } else if (showAll) {
            certificateNotifications.push({
              vehicleId: vehicle.id,
              vehicleModel: vehicle.VehicleModel?.model || 'Unknown Model',
              registrationNumber: vehicle.registrationNumber,
              certificateType: 'Pollution',
              status: 'valid',
              daysLeft: daysLeft,
              dueDate: vehicle.pollutionDue,
              severity: 'success',
              priority: 3
            });
          }
        }
        
        // Check insurance certificate
        if (vehicle.insuranceDue) {
          const insuranceDue = new Date(vehicle.insuranceDue);
          const daysLeft = Math.ceil((insuranceDue - currentDate) / (1000 * 60 * 60 * 24));
          
          if (daysLeft < 0) {
            certificateNotifications.push({
              vehicleId: vehicle.id,
              vehicleModel: vehicle.VehicleModel?.model || 'Unknown Model',
              registrationNumber: vehicle.registrationNumber,
              certificateType: 'Insurance',
              status: 'expired',
              daysLeft: Math.abs(daysLeft),
              dueDate: vehicle.insuranceDue,
              severity: 'error',
              priority: 1
            });
          } else if (daysLeft <= 30) {
            certificateNotifications.push({
              vehicleId: vehicle.id,
              vehicleModel: vehicle.VehicleModel?.model || 'Unknown Model',
              registrationNumber: vehicle.registrationNumber,
              certificateType: 'Insurance',
              status: 'expiring',
              daysLeft: daysLeft,
              dueDate: vehicle.insuranceDue,
              severity: 'warning',
              priority: 2
            });
          } else if (showAll) {
            certificateNotifications.push({
              vehicleId: vehicle.id,
              vehicleModel: vehicle.VehicleModel?.model || 'Unknown Model',
              registrationNumber: vehicle.registrationNumber,
              certificateType: 'Insurance',
              status: 'valid',
              daysLeft: daysLeft,
              dueDate: vehicle.insuranceDue,
              severity: 'success',
              priority: 3
            });
          }
        }
      });
      
      // Sort by priority (expired first, then expiring, then valid)
      certificateNotifications.sort((a, b) => a.priority - b.priority || a.daysLeft - b.daysLeft);
      
      setNotifications(certificateNotifications);
    } catch (error) {
      console.error('Error fetching certificate status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'expired': return <Warning color="error" />;
      case 'expiring': return <Schedule color="warning" />;
      case 'valid': return <CheckCircle color="success" />;
      default: return <Warning />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'expired': return 'error';
      case 'expiring': return 'warning';
      case 'valid': return 'success';
      default: return 'default';
    }
  };

  const getStatusText = (notification) => {
    if (notification.status === 'expired') {
      return `Expired ${notification.daysLeft} days ago`;
    } else if (notification.status === 'expiring') {
      return `Expires in ${notification.daysLeft} days`;
    } else {
      return `Valid for ${notification.daysLeft} days`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleViewVehicle = (vehicleId) => {
    navigate(`/vehicles/${vehicleId}`);
  };

  const expiredCount = notifications.filter(n => n.status === 'expired').length;
  const expiringCount = notifications.filter(n => n.status === 'expiring').length;
  const validCount = notifications.filter(n => n.status === 'valid').length;

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Typography>Loading certificate status...</Typography>
        </CardContent>
      </Card>
    );
  }

  // If not showing all and no critical notifications, show summary
  if (!showAll && expiredCount === 0 && expiringCount === 0) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" alignItems="center" mb={2}>
            <CheckCircle color="success" sx={{ mr: 1 }} />
            <Typography variant="h6">All Certificates Valid</Typography>
          </Box>
          <Typography variant="body2" color="textSecondary">
            No certificates are expired or expiring within 30 days.
          </Typography>
          <Button 
            variant="outlined" 
            size="small" 
            sx={{ mt: 2 }}
            onClick={() => setDetailsOpen(true)}
          >
            View All Certificates
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      {/* Summary Alert */}
      {(expiredCount > 0 || expiringCount > 0) && (
        <Alert severity={expiredCount > 0 ? "error" : "warning"} sx={{ mb: 2 }}>
          <AlertTitle>Certificate Expiry Notifications</AlertTitle>
          {expiredCount > 0 && (
            <Typography variant="body2">
              {expiredCount} certificate(s) have expired and need immediate attention.
            </Typography>
          )}
          {expiringCount > 0 && (
            <Typography variant="body2">
              {expiringCount} certificate(s) are expiring within 30 days.
            </Typography>
          )}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Box display="flex" alignItems="center">
              <NotificationsActive color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Certificate Status</Typography>
            </Box>
            {!showAll && (
              <Button 
                variant="outlined" 
                size="small"
                onClick={() => setDetailsOpen(true)}
              >
                View All
              </Button>
            )}
          </Box>

          {/* Summary Stats */}
          <Box display="flex" gap={2} mb={3}>
            <Chip
              icon={<Warning />}
              label={`${expiredCount} Expired`}
              color="error"
              variant={expiredCount > 0 ? "filled" : "outlined"}
            />
            <Chip
              icon={<Schedule />}
              label={`${expiringCount} Expiring`}
              color="warning"
              variant={expiringCount > 0 ? "filled" : "outlined"}
            />
            <Chip
              icon={<CheckCircle />}
              label={`${validCount} Valid`}
              color="success"
              variant="outlined"
            />
          </Box>

          {/* Notifications List */}
          {showAll ? (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Vehicle</TableCell>
                    <TableCell>Certificate</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Due Date</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {notifications.map((notification, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {notification.registrationNumber}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {notification.vehicleModel}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{notification.certificateType}</TableCell>
                      <TableCell>
                        <Chip
                          icon={getStatusIcon(notification.status)}
                          label={getStatusText(notification)}
                          color={getStatusColor(notification.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{formatDate(notification.dueDate)}</TableCell>
                      <TableCell>
                        <Tooltip title="View Vehicle Details">
                          <IconButton 
                            size="small"
                            onClick={() => handleViewVehicle(notification.vehicleId)}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <List>
              {notifications.slice(0, 5).map((notification, index) => (
                <ListItem key={index} divider>
                  <ListItemIcon>
                    {getStatusIcon(notification.status)}
                  </ListItemIcon>
                  <ListItemText
                    primary={`${notification.registrationNumber} - ${notification.certificateType}`}
                    secondary={
                      <Box>
                        <Typography variant="body2" component="span">
                          {notification.vehicleModel}
                        </Typography>
                        <br />
                        <Typography variant="caption" color="textSecondary">
                          {getStatusText(notification)} • Due: {formatDate(notification.dueDate)}
                        </Typography>
                      </Box>
                    }
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleViewVehicle(notification.vehicleId)}
                  >
                    View
                  </Button>
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>All Certificate Status</DialogTitle>
        <DialogContent>
          <CertificateExpiryNotifications showAll={true} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CertificateExpiryNotifications;