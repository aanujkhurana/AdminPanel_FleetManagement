import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, Grid,
  Chip, IconButton, Menu, MenuItem, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl,
  InputLabel, Select, CircularProgress, Tabs, Tab,
  Alert, AlertTitle, LinearProgress, InputAdornment, Tooltip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { 
  Add, MoreVert, Edit, Visibility, Delete, Restore,
  DirectionsCar, Search, Analytics, Notifications,
  TrendingUp, Warning, Schedule, FilterList, Refresh
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { vehiclesAPI, branchesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';
import CertificateExpiryNotifications from '../components/CertificateExpiryNotifications';
import VehicleUtilizationMetrics from '../components/VehicleUtilizationMetrics';
import ModernCard from '../components/ModernCard';
import ModernButton from '../components/ModernButton';
import LoadingSpinner from '../components/LoadingSpinner';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vehicles-tabpanel-${index}`}
      aria-labelledby={`vehicles-tab-${index}`}
      {...other}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [fleetOverview, setFleetOverview] = useState({
    totalVehicles: 0,
    availableVehicles: 0,
    bookedVehicles: 0,
    inMaintenance: 0,
    inRepair: 0,
    toRefuel: 0,
    insuranceDue: 0,
    pollutionDue: 0
  });
  const [filters, setFilters] = useState({
    branch_id: '',
    status: '',
    search: ''
  });
  const [form, setForm] = useState({
    branch_id: '',
    model_name: '',
    year: new Date().getFullYear(),
    color: '',
    reg_number: '',
    engine_capacity: '',
    hourly_rate: '',
    rc_cert_url: '',
    pollution_cert_url: '',
    insurance_cert_url: '',
    pollution_due: '',
    odometer: 0
  });

  const navigate = useNavigate();
  const { success, error } = useNotification();

  useEffect(() => {
    fetchVehicles();
    fetchBranches();
    fetchFleetOverview();
  }, []);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.branch_id) params.branch_id = filters.branch_id;
      if (filters.status) params.status = filters.status;
      if (filters.search) params.search = filters.search;

      const response = await vehiclesAPI.getAll(params);
      setVehicles(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      error('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await branchesAPI.getAll();
      setBranches(Array.isArray(response.data) ? response.data.filter(b => b.status === 'active') : []);
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  const fetchFleetOverview = async () => {
    try {
      const response = await vehiclesAPI.getOverview();
      setFleetOverview(response.data);
    } catch (err) {
      console.error('Error fetching fleet overview:', err);
    }
  };

  const handleCreate = async () => {
    try {
      await vehiclesAPI.create(form);
      success('Vehicle created successfully');
      setCreateDialogOpen(false);
      resetForm();
      fetchVehicles();
    } catch (err) {
      console.error('Error creating vehicle:', err);
      error(err.response?.data?.message || 'Failed to create vehicle');
    }
  };

  const handleDelete = async (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        await vehiclesAPI.delete(vehicleId);
        success('Vehicle deleted successfully');
        fetchVehicles();
      } catch (err) {
        console.error('Error deleting vehicle:', err);
        error(err.response?.data?.message || 'Failed to delete vehicle');
      }
    }
    setAnchorEl(null);
  };

  const handleRestore = async (vehicleId) => {
    try {
      await vehiclesAPI.restore(vehicleId);
      success('Vehicle restored successfully');
      fetchVehicles();
    } catch (err) {
      console.error('Error restoring vehicle:', err);
      error(err.response?.data?.message || 'Failed to restore vehicle');
    }
    setAnchorEl(null);
  };

  const resetForm = () => {
    setForm({
      branch_id: '',
      model_name: '',
      year: new Date().getFullYear(),
      color: '',
      reg_number: '',
      engine_capacity: '',
      hourly_rate: '',
      rc_cert_url: '',
      pollution_cert_url: '',
      insurance_cert_url: '',
      pollution_due: '',
      odometer: 0
    });
  };

  const handleMenuClick = (event, vehicle) => {
    setSelectedVehicle(vehicle);
    setAnchorEl(event.currentTarget);
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    fetchVehicles();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'deleted': return 'error';
      default: return 'default';
    }
  };

  const columns = [
    { 
      field: 'registrationNumber', 
      headerName: 'Registration', 
      width: 140,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {params.value}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            {params.row.VehicleModel?.model || 'Unknown Model'}
          </Typography>
        </Box>
      )
    },
    { 
      field: 'manufacturingYear', 
      headerName: 'Year', 
      width: 80 
    },
    { 
      field: 'color', 
      headerName: 'Color', 
      width: 100 
    },
    {
      field: 'fuelType',
      headerName: 'Fuel',
      width: 80,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small"
          color={params.value === 'Electric' ? 'success' : 'default'}
        />
      )
    },
    { 
      field: 'rate', 
      headerName: 'Rate/Hr', 
      width: 100,
      renderCell: (params) => {
        const rate = params.value && params.value.length > 0 ? params.value[0]?.rate : 0;
        return `₹${rate || 0}`;
      }
    },
    { 
      field: 'total_bookings', 
      headerName: 'Bookings', 
      width: 100,
      renderCell: (params) => params.value || 0
    },
    {
      field: 'utilization',
      headerName: 'Utilization',
      width: 120,
      renderCell: (params) => {
        // Calculate utilization based on bookings and vehicle age
        const bookings = params.row.total_bookings || 0;
        const createdDate = new Date(params.row.createdAt);
        const daysSinceCreated = Math.max(1, Math.ceil((new Date() - createdDate) / (1000 * 60 * 60 * 24)));
        const utilizationRate = Math.min(100, Math.round((bookings / daysSinceCreated) * 100));
        
        return (
          <Box display="flex" alignItems="center" width="100%">
            <Typography variant="caption" sx={{ mr: 1 }}>
              {utilizationRate}%
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={utilizationRate} 
              sx={{ flexGrow: 1, height: 4 }}
              color={utilizationRate > 70 ? 'success' : utilizationRate > 40 ? 'warning' : 'error'}
            />
          </Box>
        );
      }
    },
    {
      field: 'statusLabel',
      headerName: 'Status',
      width: 140,
      renderCell: (params) => {
        const status = params.value || 'Available';
        const isAvailable = status === 'Available';
        const isBooked = status.includes('Booked');
        const needsAttention = status.includes('Repair') || status.includes('Maintenance') || status.includes('Refueling');
        
        return (
          <Chip
            label={status}
            color={isAvailable ? 'success' : isBooked ? 'info' : needsAttention ? 'warning' : 'default'}
            size="small"
            sx={{ maxWidth: '130px' }}
          />
        );
      }
    },
    {
      field: 'certificates',
      headerName: 'Certificates',
      width: 120,
      renderCell: (params) => {
        const currentDate = new Date();
        const pollutionDue = params.row.pollutionDue ? new Date(params.row.pollutionDue) : null;
        const insuranceDue = params.row.insuranceDue ? new Date(params.row.insuranceDue) : null;
        
        const pollutionExpired = pollutionDue && pollutionDue < currentDate;
        const insuranceExpired = insuranceDue && insuranceDue < currentDate;
        const pollutionExpiring = pollutionDue && !pollutionExpired && 
          (pollutionDue - currentDate) / (1000 * 60 * 60 * 24) <= 30;
        const insuranceExpiring = insuranceDue && !insuranceExpired && 
          (insuranceDue - currentDate) / (1000 * 60 * 60 * 24) <= 30;
        
        if (pollutionExpired || insuranceExpired) {
          return <Chip label="Expired" color="error" size="small" />;
        } else if (pollutionExpiring || insuranceExpiring) {
          return <Chip label="Expiring" color="warning" size="small" />;
        } else {
          return <Chip label="Valid" color="success" size="small" />;
        }
      }
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Box>
          <IconButton
            size="small"
            onClick={() => navigate(`/vehicles/${params.row.id}`)}
          >
            <Visibility />
          </IconButton>
          <IconButton
            size="small"
            onClick={(e) => handleMenuClick(e, params.row)}
          >
            <MoreVert />
          </IconButton>
        </Box>
      )
    }
  ];

  if (loading) {
    return <LoadingSpinner message="Loading fleet data..." />;
  }

  return (
    <Box>
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Typography 
            variant="h3" 
            sx={{ 
              fontWeight: 700,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Fleet Management
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Tooltip title="Refresh Data" arrow>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <IconButton 
                  onClick={() => { fetchVehicles(); fetchFleetOverview(); }}
                  sx={{
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)',
                    },
                  }}
                >
                  <Refresh />
                </IconButton>
              </motion.div>
            </Tooltip>
            <ModernButton
              variant="contained"
              startIcon={<Add />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Add Vehicle
            </ModernButton>
          </Box>
        </Box>
      </motion.div>

      {/* Fleet Overview Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
          Fleet Overview
        </Typography>
        <Grid container spacing={3} mb={4}>
          {[
            {
              title: 'Total Vehicles',
              value: fleetOverview.totalVehicles,
              icon: <DirectionsCar fontSize="large" />,
              color: 'primary',
              index: 0
            },
            {
              title: 'Available',
              value: fleetOverview.availableVehicles,
              icon: <TrendingUp fontSize="large" />,
              color: 'success',
              index: 1
            },
            {
              title: 'Booked',
              value: fleetOverview.bookedVehicles,
              icon: <Schedule fontSize="large" />,
              color: 'info',
              index: 2
            },
            {
              title: 'Certificates Due',
              value: fleetOverview.insuranceDue + fleetOverview.pollutionDue,
              icon: <Warning fontSize="large" />,
              color: 'warning',
              index: 3
            }
          ].map((stat) => (
            <Grid item xs={12} sm={6} md={3} key={stat.title}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: stat.index * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <ModernCard hover gradient>
                  <CardContent sx={{ textAlign: 'center', p: 3 }}>
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.5, delay: stat.index * 0.1 + 0.3, type: "spring" }}
                    >
                      <Box 
                        sx={{ 
                          p: 2,
                          borderRadius: 2,
                          background: `linear-gradient(135deg, ${
                            stat.color === 'primary' ? 'rgba(102, 126, 234, 0.1)' : 
                            stat.color === 'success' ? 'rgba(16, 185, 129, 0.1)' : 
                            stat.color === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 
                            stat.color === 'info' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(102, 126, 234, 0.1)'
                          } 0%, ${
                            stat.color === 'primary' ? 'rgba(118, 75, 162, 0.1)' : 
                            stat.color === 'success' ? 'rgba(5, 150, 105, 0.1)' : 
                            stat.color === 'warning' ? 'rgba(217, 119, 6, 0.1)' : 
                            stat.color === 'info' ? 'rgba(37, 99, 235, 0.1)' : 'rgba(118, 75, 162, 0.1)'
                          } 100%)`,
                          color: `${stat.color}.main`,
                          mb: 2,
                          mx: 'auto',
                          width: 'fit-content',
                        }}
                      >
                        {stat.icon}
                      </Box>
                    </motion.div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.5, delay: stat.index * 0.1 + 0.4, type: "spring" }}
                    >
                      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                        {stat.value}
                      </Typography>
                    </motion.div>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {stat.title}
                    </Typography>
                  </CardContent>
                </ModernCard>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>

      {/* Certificate Expiry Notifications */}
      <Box mb={3}>
        <CertificateExpiryNotifications />
      </Box>

      {/* Tabs for different views */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab 
              label="Fleet List" 
              icon={<DirectionsCar />} 
              iconPosition="start"
            />
            <Tab 
              label="Analytics" 
              icon={<Analytics />} 
              iconPosition="start"
            />
            <Tab 
              label="Notifications" 
              icon={<Notifications />} 
              iconPosition="start"
            />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <ModernCard sx={{ mb: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <FilterList sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Filters & Search
                  </Typography>
                </Box>
                <Grid container spacing={3} alignItems="center">
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Branch</InputLabel>
                      <Select
                        value={filters.branch_id}
                        onChange={(e) => handleFilterChange('branch_id', e.target.value)}
                        label="Branch"
                        sx={{ borderRadius: 2 }}
                      >
                        <MenuItem value="">All Branches</MenuItem>
                        {branches.map(branch => (
                          <MenuItem key={branch.id} value={branch.id}>
                            {branch.branch_code} - {branch.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth>
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={filters.status}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        label="Status"
                        sx={{ borderRadius: 2 }}
                      >
                        <MenuItem value="">All Status</MenuItem>
                        <MenuItem value="active">Active</MenuItem>
                        <MenuItem value="deleted">Deleted</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      label="Search vehicles..."
                      value={filters.search}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                      fullWidth
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search color="action" />
                          </InputAdornment>
                        ),
                      }}
                      placeholder="Model, Registration, Branch"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                        },
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <ModernButton
                      variant="contained"
                      onClick={handleSearch}
                      fullWidth
                      startIcon={<Search />}
                    >
                      Search Fleet
                    </ModernButton>
                  </Grid>
                </Grid>
              </CardContent>
            </ModernCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <ModernCard>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Fleet Vehicles ({vehicles.length})
                  </Typography>
                </Box>
                <div style={{ height: 600, width: '100%' }}>
                  <DataGrid
                    rows={vehicles}
                    columns={columns}
                    pageSize={25}
                    rowsPerPageOptions={[25, 50, 100]}
                    disableSelectionOnClick
                    getRowId={(row) => row.id}
                    sx={{
                      border: 'none',
                      '& .MuiDataGrid-cell': {
                        borderColor: 'rgba(224, 224, 224, 0.5)',
                      },
                      '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: 'rgba(102, 126, 234, 0.04)',
                        borderColor: 'rgba(224, 224, 224, 0.5)',
                        fontWeight: 600,
                      },
                      '& .MuiDataGrid-row:hover': {
                        backgroundColor: 'rgba(102, 126, 234, 0.04)',
                      },
                    }}
                  />
                </div>
              </CardContent>
            </ModernCard>
          </motion.div>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box p={3}>
            <Typography variant="h6" gutterBottom>Fleet Analytics Dashboard</Typography>
            
            {/* Fleet Performance Metrics */}
            <Grid container spacing={3} mb={4}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Fleet Utilization</Typography>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Typography variant="h3" color="primary.main" sx={{ mr: 2 }}>
                        {fleetOverview.totalVehicles > 0 
                          ? Math.round((fleetOverview.bookedVehicles / fleetOverview.totalVehicles) * 100)
                          : 0}%
                      </Typography>
                      <Box flexGrow={1}>
                        <LinearProgress 
                          variant="determinate" 
                          value={fleetOverview.totalVehicles > 0 
                            ? (fleetOverview.bookedVehicles / fleetOverview.totalVehicles) * 100
                            : 0} 
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                      {fleetOverview.bookedVehicles} of {fleetOverview.totalVehicles} vehicles currently booked
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Maintenance Status</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="textSecondary">In Maintenance</Typography>
                        <Typography variant="h4" color="warning.main">
                          {fleetOverview.inMaintenance}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="textSecondary">In Repair</Typography>
                        <Typography variant="h4" color="error.main">
                          {fleetOverview.inRepair}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Certificate Status Overview */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Certificate Status Overview</Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Box textAlign="center">
                      <Typography variant="h3" color="error.main">
                        {fleetOverview.insuranceDue}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Insurance Due/Expired
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box textAlign="center">
                      <Typography variant="h3" color="warning.main">
                        {fleetOverview.pollutionDue}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Pollution Due/Expired
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box textAlign="center">
                      <Typography variant="h3" color="info.main">
                        {fleetOverview.toRefuel}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Need Refueling
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Fleet Utilization Metrics */}
            <VehicleUtilizationMetrics />
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box p={3}>
            <Typography variant="h6" gutterBottom>Certificate Expiry Notifications</Typography>
            <CertificateExpiryNotifications showAll={true} />
          </Box>
        </TabPanel>
      </Card>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => navigate(`/vehicles/${selectedVehicle?.id}`)}>
          <Visibility sx={{ mr: 1 }} /> View Details
        </MenuItem>
        {selectedVehicle?.status === 'active' && (
          <MenuItem onClick={() => handleDelete(selectedVehicle.id)}>
            <Delete sx={{ mr: 1 }} /> Delete
          </MenuItem>
        )}
        {selectedVehicle?.status === 'deleted' && (
          <MenuItem onClick={() => handleRestore(selectedVehicle.id)}>
            <Restore sx={{ mr: 1 }} /> Restore
          </MenuItem>
        )}
      </Menu>

      {/* Create Vehicle Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Vehicle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Branch</InputLabel>
                <Select
                  value={form.branch_id}
                  onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
                  label="Branch"
                >
                  {branches.map(branch => (
                    <MenuItem key={branch.id} value={branch.id}>
                      {branch.branch_code} - {branch.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Model Name"
                value={form.model_name}
                onChange={(e) => setForm({ ...form, model_name: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Year"
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: parseInt(e.target.value) })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Registration Number"
                value={form.reg_number}
                onChange={(e) => setForm({ ...form, reg_number: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Engine Capacity"
                value={form.engine_capacity}
                onChange={(e) => setForm({ ...form, engine_capacity: e.target.value })}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Hourly Rate (₹)"
                type="number"
                value={form.hourly_rate}
                onChange={(e) => setForm({ ...form, hourly_rate: parseFloat(e.target.value) })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Pollution Due Date"
                type="date"
                value={form.pollution_due}
                onChange={(e) => setForm({ ...form, pollution_due: e.target.value })}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Odometer Reading"
                type="number"
                value={form.odometer}
                onChange={(e) => setForm({ ...form, odometer: parseInt(e.target.value) })}
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Add Vehicle</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
