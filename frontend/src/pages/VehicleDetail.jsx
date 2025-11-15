import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Grid, Chip, Button,
  Tabs, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, CircularProgress
} from '@mui/material';
import { 
  ArrowBack, Edit, Add, DirectionsCar, Build, 
  Assignment, History, Analytics, TrendingUp 
} from '@mui/icons-material';
import { vehiclesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';
import VehicleAnalytics from '../components/VehicleAnalytics';
import VehiclePerformanceTracker from '../components/VehiclePerformanceTracker';
import VehicleUtilizationMetrics from '../components/VehicleUtilizationMetrics';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vehicle-tabpanel-${index}`}
      aria-labelledby={`vehicle-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [maintenances, setMaintenances] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false);
  const [repairDialogOpen, setRepairDialogOpen] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState({
    description: '',
    date: new Date().toISOString().split('T')[0],
    cost: ''
  });
  const [repairForm, setRepairForm] = useState({
    description: '',
    date: new Date().toISOString().split('T')[0],
    cost: ''
  });
  const { success, error } = useNotification();

  useEffect(() => {
    fetchVehicleDetails();
  }, [id]);

  const fetchVehicleDetails = async () => {
    try {
      setLoading(true);
      const response = await vehiclesAPI.getById(id);
      const { vehicle: vehicleData, bookings: bookingsData, maintenances: maintenancesData, repairs: repairsData } = response.data;
      
      setVehicle(vehicleData);
      setBookings(bookingsData);
      setMaintenances(maintenancesData);
      setRepairs(repairsData);
    } catch (err) {
      console.error('Error fetching vehicle details:', err);
      error('Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMaintenance = async () => {
    try {
      await vehiclesAPI.addMaintenance(id, maintenanceForm);
      success('Maintenance record added successfully');
      setMaintenanceDialogOpen(false);
      setMaintenanceForm({
        description: '',
        date: new Date().toISOString().split('T')[0],
        cost: ''
      });
      fetchVehicleDetails();
    } catch (err) {
      console.error('Error adding maintenance:', err);
      error(err.response?.data?.message || 'Failed to add maintenance record');
    }
  };

  const handleAddRepair = async () => {
    try {
      await vehiclesAPI.addRepair(id, repairForm);
      success('Repair record added successfully');
      setRepairDialogOpen(false);
      setRepairForm({
        description: '',
        date: new Date().toISOString().split('T')[0],
        cost: ''
      });
      fetchVehicleDetails();
    } catch (err) {
      console.error('Error adding repair:', err);
      error(err.response?.data?.message || 'Failed to add repair record');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'deleted': return 'error';
      case 'completed': return 'success';
      case 'confirmed': return 'info';
      default: return 'default';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount) => {
    return `₹${parseFloat(amount || 0).toLocaleString()}`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!vehicle) {
    return (
      <Box>
        <Typography variant="h6">Vehicle not found</Typography>
        <Button onClick={() => navigate('/vehicles')} startIcon={<ArrowBack />}>
          Back to Fleet
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate('/vehicles')} sx={{ mr: 1 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {vehicle.model_name} - {vehicle.reg_number}
        </Typography>
        <Chip
          label={vehicle.status}
          color={getStatusColor(vehicle.status)}
          sx={{ mr: 2 }}
        />
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={() => navigate('/vehicles')} // Would navigate to edit form
        >
          Edit
        </Button>
      </Box>

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Vehicle Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Branch
                  </Typography>
                  <Typography variant="body1">
                    {vehicle.branch_code} - {vehicle.branch_name}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Model
                  </Typography>
                  <Typography variant="body1">{vehicle.model_name}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Year
                  </Typography>
                  <Typography variant="body1">{vehicle.year}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Color
                  </Typography>
                  <Typography variant="body1">{vehicle.color}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Engine Capacity
                  </Typography>
                  <Typography variant="body1">{vehicle.engine_capacity}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Hourly Rate
                  </Typography>
                  <Typography variant="body1">{formatCurrency(vehicle.hourly_rate)}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Odometer
                  </Typography>
                  <Typography variant="body1">{vehicle.odometer?.toLocaleString()} km</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Pollution Due
                  </Typography>
                  <Typography variant="body1">
                    {vehicle.pollution_due ? formatDate(vehicle.pollution_due) : 'Not set'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Assignment sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4">{bookings.length}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Total Bookings
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Build sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                  <Typography variant="h4">{maintenances.length}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Maintenance Records
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="Bookings" icon={<Assignment />} iconPosition="start" />
            <Tab label="Maintenance" icon={<Build />} iconPosition="start" />
            <Tab label="Repairs" icon={<DirectionsCar />} iconPosition="start" />
            <Tab label="Analytics" icon={<Analytics />} iconPosition="start" />
            <Tab label="Performance" icon={<TrendingUp />} iconPosition="start" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Typography variant="h6" gutterBottom>
            Booking History
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Start Time</TableCell>
                  <TableCell>End Time</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No bookings found
                    </TableCell>
                  </TableRow>
                ) : (
                  bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        {booking.user_name ? (
                          <Box>
                            <Typography variant="body2">{booking.user_name}</Typography>
                            <Typography variant="caption" color="textSecondary">
                              {booking.user_email}
                            </Typography>
                          </Box>
                        ) : (
                          'Unknown User'
                        )}
                      </TableCell>
                      <TableCell>{formatDateTime(booking.start_time)}</TableCell>
                      <TableCell>{formatDateTime(booking.end_time)}</TableCell>
                      <TableCell>
                        <Chip
                          label={booking.status}
                          color={getStatusColor(booking.status)}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Maintenance Records</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setMaintenanceDialogOpen(true)}
            >
              Add Maintenance
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Cost</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {maintenances.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No maintenance records found
                    </TableCell>
                  </TableRow>
                ) : (
                  maintenances.map((maintenance) => (
                    <TableRow key={maintenance.id}>
                      <TableCell>{formatDate(maintenance.date)}</TableCell>
                      <TableCell>{maintenance.description}</TableCell>
                      <TableCell>{formatCurrency(maintenance.cost)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Repair Records</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setRepairDialogOpen(true)}
            >
              Add Repair
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Cost</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {repairs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No repair records found
                    </TableCell>
                  </TableRow>
                ) : (
                  repairs.map((repair) => (
                    <TableRow key={repair.id}>
                      <TableCell>{formatDate(repair.date)}</TableCell>
                      <TableCell>{repair.description}</TableCell>
                      <TableCell>{formatCurrency(repair.cost)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Box>
            <Typography variant="h6" gutterBottom>Vehicle Analytics & Utilization</Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <VehicleUtilizationMetrics vehicleId={id} />
              </Grid>
              <Grid item xs={12}>
                <VehicleAnalytics vehicleId={id} vehicle={vehicle} />
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <VehiclePerformanceTracker vehicleId={id} />
        </TabPanel>
      </Card>

      {/* Add Maintenance Dialog */}
      <Dialog open={maintenanceDialogOpen} onClose={() => setMaintenanceDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Maintenance Record</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Description"
                value={maintenanceForm.description}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                fullWidth
                multiline
                rows={3}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Date"
                type="date"
                value={maintenanceForm.date}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, date: e.target.value })}
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Cost (₹)"
                type="number"
                value={maintenanceForm.cost}
                onChange={(e) => setMaintenanceForm({ ...maintenanceForm, cost: e.target.value })}
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMaintenanceDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddMaintenance} variant="contained">Add Record</Button>
        </DialogActions>
      </Dialog>

      {/* Add Repair Dialog */}
      <Dialog open={repairDialogOpen} onClose={() => setRepairDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Repair Record</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Description"
                value={repairForm.description}
                onChange={(e) => setRepairForm({ ...repairForm, description: e.target.value })}
                fullWidth
                multiline
                rows={3}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Date"
                type="date"
                value={repairForm.date}
                onChange={(e) => setRepairForm({ ...repairForm, date: e.target.value })}
                fullWidth
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Cost (₹)"
                type="number"
                value={repairForm.cost}
                onChange={(e) => setRepairForm({ ...repairForm, cost: e.target.value })}
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRepairDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddRepair} variant="contained">Add Record</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}