import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  IconButton,
  Divider
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Person,
  Phone,
  Email,
  CalendarToday,
  Receipt,
  Payment,
  DirectionsCar
} from '@mui/icons-material';
import { customersAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    phoneNumber: '',
    email: ''
  });
  const [editErrors, setEditErrors] = useState({});

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await customersAPI.getById(id);
      
      if (response.data) {
        setCustomer(response.data);
        setEditForm({
          name: response.data.name || '',
          phoneNumber: response.data.phoneNumber || '',
          email: response.data.email || ''
        });
      }
    } catch (err) {
      console.error('Error fetching customer:', err);
      setError(err.message || 'Failed to fetch customer details');
      showNotification('Failed to fetch customer details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCustomer();
    }
  }, [id]);

  const handleEditClick = () => {
    setEditDialogOpen(true);
    setEditErrors({});
  };

  const handleEditClose = () => {
    setEditDialogOpen(false);
    setEditErrors({});
    // Reset form to original values
    if (customer) {
      setEditForm({
        name: customer.name || '',
        phoneNumber: customer.phoneNumber || '',
        email: customer.email || ''
      });
    }
  };

  const handleEditFormChange = (field) => (event) => {
    const value = event.target.value;
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error for this field
    if (editErrors[field]) {
      setEditErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!editForm.name.trim()) {
      errors.name = 'Name is required';
    } else if (editForm.name.length > 255) {
      errors.name = 'Name must be less than 255 characters';
    }
    
    if (!editForm.phoneNumber.trim()) {
      errors.phoneNumber = 'Phone number is required';
    } else if (editForm.phoneNumber.length > 15) {
      errors.phoneNumber = 'Phone number must be less than 15 characters';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(editForm.phoneNumber)) {
      errors.phoneNumber = 'Please enter a valid phone number (digits, spaces, dashes, parentheses allowed)';
    }
    
    if (editForm.email && editForm.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editForm.email)) {
        errors.email = 'Please enter a valid email address';
      } else if (editForm.email.length > 255) {
        errors.email = 'Email must be less than 255 characters';
      }
    }
    
    return errors;
  };

  const handleEditSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }
    
    try {
      setEditLoading(true);
      
      const updateData = {
        name: editForm.name.trim(),
        phoneNumber: editForm.phoneNumber.trim(),
        email: editForm.email.trim() || null
      };
      
      const response = await customersAPI.update(id, updateData);
      
      if (response.data) {
        setCustomer(response.data);
        setEditDialogOpen(false);
        showNotification('Customer updated successfully', 'success');
      }
    } catch (err) {
      console.error('Error updating customer:', err);
      
      // Handle validation errors from backend
      if (err.errors && typeof err.errors === 'object') {
        setEditErrors(err.errors);
      } else {
        showNotification(err.message || 'Failed to update customer', 'error');
      }
    } finally {
      setEditLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
  };

  const getBookingStatusColor = (status) => {
    const statusColors = {
      'pending': 'warning',
      'confirmed': 'info',
      'active': 'success',
      'completed': 'success',
      'cancelled': 'error',
      'booked': 'primary',
      'handover': 'secondary'
    };
    return statusColors[status] || 'default';
  };

  const calculateTotalPaid = (payments) => {
    if (!payments || !Array.isArray(payments)) return 0;
    return payments.reduce((total, payment) => total + (payment.amount || 0), 0);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !customer) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/customers')}
          sx={{ mb: 2 }}
        >
          Back to Customers
        </Button>
        <Alert severity="error">
          {error || 'Customer not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <IconButton onClick={() => navigate('/customers')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h4" component="h1">
            Customer Details
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Edit />}
          onClick={handleEditClick}
        >
          Edit Customer
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Customer Information */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Person color="primary" />
                <Typography variant="h6">Customer Information</Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  Name
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {customer.name}
                </Typography>
              </Box>
              
              <Box mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  Phone Number
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <Phone fontSize="small" />
                  <Typography variant="body1">
                    {formatPhoneNumber(customer.phoneNumber)}
                  </Typography>
                </Box>
              </Box>
              
              {customer.email && (
                <Box mb={2}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Email
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Email fontSize="small" />
                    <Typography variant="body1">
                      {customer.email}
                    </Typography>
                  </Box>
                </Box>
              )}
              
              <Divider sx={{ my: 2 }} />
              
              <Box mb={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  Customer Since
                </Typography>
                <Box display="flex" alignItems="center" gap={1}>
                  <CalendarToday fontSize="small" />
                  <Typography variant="body2">
                    {formatDate(customer.createdAt)}
                  </Typography>
                </Box>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {formatDate(customer.updatedAt)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Booking History */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Receipt color="primary" />
                <Typography variant="h6">Booking History</Typography>
                <Chip 
                  label={`${customer.Bookings?.length || 0} bookings`}
                  size="small"
                  color="primary"
                />
              </Box>
              
              {!customer.Bookings || customer.Bookings.length === 0 ? (
                <Typography variant="body2" color="text.secondary" textAlign="center" py={4}>
                  No bookings found for this customer.
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Booking ID</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Total Paid</TableCell>
                        <TableCell>Vehicle</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {customer.Bookings.map((booking) => (
                        <TableRow key={booking.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight="medium">
                              #{booking.id}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {formatDate(booking.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={booking.status || 'Unknown'}
                              size="small"
                              color={getBookingStatusColor(booking.status)}
                            />
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <Payment fontSize="small" color="action" />
                              <Typography variant="body2">
                                ${calculateTotalPaid(booking.Payments).toFixed(2)}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              <DirectionsCar fontSize="small" color="action" />
                              <Typography variant="body2">
                                {booking.Vehicle?.registrationNumber || 'N/A'}
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Edit Customer Dialog */}
      <Dialog open={editDialogOpen} onClose={handleEditClose} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Customer</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Name"
              value={editForm.name}
              onChange={handleEditFormChange('name')}
              error={!!editErrors.name}
              helperText={editErrors.name}
              margin="normal"
              required
            />
            
            <TextField
              fullWidth
              label="Phone Number"
              value={editForm.phoneNumber}
              onChange={handleEditFormChange('phoneNumber')}
              error={!!editErrors.phoneNumber}
              helperText={editErrors.phoneNumber}
              margin="normal"
              required
            />
            
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={editForm.email}
              onChange={handleEditFormChange('email')}
              error={!!editErrors.email}
              helperText={editErrors.email}
              margin="normal"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose} disabled={editLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleEditSubmit} 
            variant="contained"
            disabled={editLoading}
          >
            {editLoading ? <CircularProgress size={20} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}