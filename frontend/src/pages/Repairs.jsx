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
import { repairsAPI, vehiclesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function Repairs() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [repairs, setRepairs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, repair: null });

  // Fetch repairs
  const fetchRepairs = async () => {
    try {
      setLoading(true);
      const params = {
        page: page + 1,
        limit: rowsPerPage,
      };
      
      if (selectedVehicle) {
        params.vehicleId = selectedVehicle;
      }

      const response = await repairsAPI.getAll(params);
      setRepairs(response.data.repairs || []);
      setTotalCount(response.data.pagination?.total || 0);
    } catch (error) {
      console.error('Error fetching repairs:', error);
      showNotification('Failed to fetch repair records', 'error');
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
    fetchRepairs();
  }, [page, rowsPerPage, selectedVehicle]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDeleteClick = (repair) => {
    setDeleteDialog({ open: true, repair });
  };

  const handleDeleteConfirm = async () => {
    try {
      await repairsAPI.delete(deleteDialog.repair.id);
      showNotification('Repair record deleted successfully', 'success');
      fetchRepairs();
      setDeleteDialog({ open: false, repair: null });
    } catch (error) {
      console.error('Error deleting repair:', error);
      showNotification('Failed to delete repair record', 'error');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, repair: null });
  };

  const handleViewDetails = (repairId) => {
    navigate(`/repairs/${repairId}`);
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

  const getRepairTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'body':
        return 'primary';
      case 'mechanical':
        return 'secondary';
      case 'electrical':
        return 'info';
      case 'accessories':
        return 'warning';
      case 'others':
        return 'default';
      default:
        return 'default';
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedVehicle('');
    setPage(0);
  };

  const filteredRepairs = repairs.filter(repair => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      repair.Vehicle?.registrationNumber?.toLowerCase().includes(searchLower) ||
      repair.repairType?.toLowerCase().includes(searchLower) ||
      repair.remarks?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Repair Management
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
            placeholder="Search by vehicle, type, or remarks"
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ minWidth: 250 }}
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

      {/* Repair Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Vehicle</TableCell>
                <TableCell>Repair Type</TableCell>
                <TableCell>Cost</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Remarks</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : filteredRepairs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No repair records found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRepairs.map((repair) => (
                  <TableRow key={repair.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {repair.Vehicle?.registrationNumber || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {repair.repairType ? (
                        <Chip
                          label={repair.repairType}
                          color={getRepairTypeColor(repair.repairType)}
                          size="small"
                          variant="outlined"
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not specified
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {repair.repairCost ? `₹${parseFloat(repair.repairCost).toFixed(2)}` : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={repair.status}
                        color={getStatusColor(repair.status)}
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          maxWidth: 200,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                        title={repair.remarks}
                      >
                        {repair.remarks || 'No remarks'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(repair.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          onClick={() => handleViewDetails(repair.id)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(repair)}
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
            Are you sure you want to delete this repair record for vehicle{' '}
            <strong>{deleteDialog.repair?.Vehicle?.registrationNumber}</strong>?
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