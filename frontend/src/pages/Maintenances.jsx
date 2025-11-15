import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Build as BuildIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { maintenanceAPI, vehiclesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function Maintenances() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [maintenances, setMaintenances] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, maintenance: null });

  // Fetch maintenances
  const fetchMaintenances = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        limit: rowsPerPage,
      };
      
      if (selectedVehicle) {
        params.vehicleId = selectedVehicle;
      }

      const response = await maintenanceAPI.getAll(params);
      setMaintenances(response.data.maintenances || []);
      setTotalCount(response.data.pagination?.total || 0);
    } catch (error) {
      console.error('Error fetching maintenances:', error);
      showNotification('Failed to fetch maintenance records', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch vehicles for filter
  const fetchVehicles = async () => {
    try {
      const response = await vehiclesAPI.getAll();
      setVehicles(response.data.vehicles || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    fetchMaintenances();
  }, [page, rowsPerPage, selectedVehicle]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDeleteClick = (maintenance) => {
    setDeleteDialog({ open: true, maintenance });
  };

  const handleDeleteConfirm = async () => {
    try {
      await maintenanceAPI.delete(deleteDialog.maintenance.id);
      showNotification('Maintenance record deleted successfully', 'success');
      fetchMaintenances();
      setDeleteDialog({ open: false, maintenance: null });
    } catch (error) {
      console.error('Error deleting maintenance:', error);
      showNotification('Failed to delete maintenance record', 'error');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, maintenance: null });
  };

  const handleViewDetails = (maintenanceId) => {
    navigate(`/maintenances/${maintenanceId}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const calculateTotalCost = (maintenance) => {
    const costs = [
      maintenance.engineOil,
      maintenance.brakeOil,
      maintenance.gearOil,
      maintenance.batteryReplacement,
      maintenance.brakePads,
      maintenance.filterReplacement,
      maintenance.washing,
    ];
    return costs.reduce((sum, cost) => sum + (parseFloat(cost) || 0), 0);
  };

  const getMaintenanceTypes = (maintenance) => {
    const types = [];
    if (maintenance.engineOil > 0) types.push('Engine Oil');
    if (maintenance.brakeOil > 0) types.push('Brake Oil');
    if (maintenance.gearOil > 0) types.push('Gear Oil');
    if (maintenance.batteryReplacement > 0) types.push('Battery');
    if (maintenance.brakePads > 0) types.push('Brake Pads');
    if (maintenance.filterReplacement > 0) types.push('Filter');
    if (maintenance.washing > 0) types.push('Washing');
    return types.join(', ') || 'No services';
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedVehicle('');
    setPage(0);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Maintenance Management
        </Typography>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            label="Search"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ minWidth: 200 }}
          />
          
          <TextField
            select
            label="Vehicle"
            variant="outlined"
            size="small"
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">All Vehicles</MenuItem>
            {vehicles.map((vehicle) => (
              <MenuItem key={vehicle.id} value={vehicle.id}>
                {vehicle.registrationNumber}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="outlined"
            startIcon={<ClearIcon />}
            onClick={clearFilters}
          >
            Clear Filters
          </Button>
        </Box>
      </Paper>

      {/* Maintenance Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Vehicle</TableCell>
                <TableCell>Services</TableCell>
                <TableCell>Total Cost</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : maintenances.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No maintenance records found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                maintenances.map((maintenance) => (
                  <TableRow key={maintenance.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {maintenance.Vehicle?.registrationNumber || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200 }}>
                        {getMaintenanceTypes(maintenance)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        ₹{calculateTotalCost(maintenance).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={maintenance.status}
                        color={getStatusColor(maintenance.status)}
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(maintenance.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          onClick={() => handleViewDetails(maintenance.id)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(maintenance)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalCount}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={handleDeleteCancel}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone.
          </Alert>
          <Typography>
            Are you sure you want to delete this maintenance record?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}