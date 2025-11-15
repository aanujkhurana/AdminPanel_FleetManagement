import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Payment,
  Extension,
  Cancel,
  CheckCircle,
  MoneyOff,
  Receipt,
} from '@mui/icons-material';
import { bookingsAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

const statusColors = {
  pending: 'warning',
  booked: 'info',
  handover: 'primary',
  received: 'success',
  cancelled: 'error',
};

const paymentStatusColors = {
  unpaid: 'error',
  partial: 'warning',
  paid: 'success',
};

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Dialog states
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [extensionDialogOpen, setExtensionDialogOpen] = useState(false);
  const [waiveDialogOpen, setWaiveDialogOpen] = useState(false);
  const [taxDialogOpen, setTaxDialogOpen] = useState(false);
  
  // Form states
  const [editForm, setEditForm] = useState({});
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    type: 'cash',
    referenceNumber: '',
  });
  const [extensionForm, setExtensionForm] = useState({
    hours: '',
    reason: '',
  });
  const [waiveForm, setWaiveForm] = useState({
    amount: '',
    reason: '',
  });
  const [taxForm, setTaxForm] = useState({
    taxInclusive: true,
  });

  const fetchBooking = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await bookingsAPI.getById(id);
      
      if (response.data) {
        const bookingData = response.data.booking || response.data;
        setBooking(bookingData);
        setEditForm({
          waivedAmount: bookingData.waivedAmount || 0,
          adjustmentAmount: bookingData.adjustmentAmount || 0,
          discount: bookingData.discount || 0,
          remarks: bookingData.remarks || '',
        });
        setTaxForm({
          taxInclusive: bookingData.taxInclusive || false,
        });
      }
    } catch (err) {
      console.error('Error fetching booking:', err);
      setError(err.message || 'Failed to fetch booking details');
      showNotification('Failed to fetch booking details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchBooking();
    }
  }, [id]);

  const handleEditBooking = async () => {
    try {
      await bookingsAPI.update(id, editForm);
      showNotification('Booking updated successfully', 'success');
      setEditDialogOpen(false);
      fetchBooking();
    } catch (err) {
      console.error('Error updating booking:', err);
      showNotification(err.message || 'Failed to update booking', 'error');
    }
  };

  const handleAddPayment = async () => {
    try {
      await bookingsAPI.updatePayment(id, paymentForm);
      showNotification('Payment added successfully', 'success');
      setPaymentDialogOpen(false);
      setPaymentForm({ amount: '', type: 'cash', referenceNumber: '' });
      fetchBooking();
    } catch (err) {
      console.error('Error adding payment:', err);
      showNotification(err.message || 'Failed to add payment', 'error');
    }
  };

  const handleExtendBooking = async () => {
    try {
      await bookingsAPI.extend(id, extensionForm);
      showNotification('Booking extended successfully', 'success');
      setExtensionDialogOpen(false);
      setExtensionForm({ hours: '', reason: '' });
      fetchBooking();
    } catch (err) {
      console.error('Error extending booking:', err);
      showNotification(err.message || 'Failed to extend booking', 'error');
    }
  };

  const handleWaiveAmount = async () => {
    try {
      await bookingsAPI.waiveLateFee(id, waiveForm);
      showNotification('Amount waived successfully', 'success');
      setWaiveDialogOpen(false);
      setWaiveForm({ amount: '', reason: '' });
      fetchBooking();
    } catch (err) {
      console.error('Error waiving amount:', err);
      showNotification(err.message || 'Failed to waive amount', 'error');
    }
  };

  const handleUpdateTax = async () => {
    try {
      await bookingsAPI.updateTax(id, taxForm);
      showNotification('Tax setting updated successfully', 'success');
      setTaxDialogOpen(false);
      fetchBooking();
    } catch (err) {
      console.error('Error updating tax:', err);
      showNotification(err.message || 'Failed to update tax setting', 'error');
    }
  };

  const handleCancelBooking = async () => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingsAPI.cancel(id, { reason: 'Cancelled by admin' });
        showNotification('Booking cancelled successfully', 'success');
        fetchBooking();
      } catch (err) {
        console.error('Error cancelling booking:', err);
        showNotification(err.message || 'Failed to cancel booking', 'error');
      }
    }
  };

  const handleCompleteBooking = async () => {
    if (window.confirm('Are you sure you want to mark this booking as complete?')) {
      try {
        await bookingsAPI.complete(id);
        showNotification('Booking completed successfully', 'success');
        fetchBooking();
      } catch (err) {
        console.error('Error completing booking:', err);
        showNotification(err.message || 'Failed to complete booking', 'error');
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !booking) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/bookings')}
          sx={{ mb: 2 }}
        >
          Back to Bookings
        </Button>
        <Alert severity="error">
          {error || 'Booking not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/bookings')}
          >
            Back to Bookings
          </Button>
          <Typography variant="h4">
            Booking Details - {booking.referenceNumber || `BK${booking.id}`}
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Chip
            label={booking.status}
            color={statusColors[booking.status] || 'default'}
            sx={{ textTransform: 'capitalize' }}
          />
          <Chip
            label={booking.paymentStatus}
            color={paymentStatusColors[booking.paymentStatus] || 'default'}
            sx={{ textTransform: 'capitalize' }}
          />
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Customer Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Customer Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Name
                  </Typography>
                  <Typography variant="body1">
                    {booking.Customer?.name || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Phone
                  </Typography>
                  <Typography variant="body1">
                    {booking.Customer?.phoneNumber || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {booking.Customer?.email || 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Booking Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Booking Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Start Date
                  </Typography>
                  <Typography variant="body1">
                    {formatDate(booking.startsAt)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    End Date
                  </Typography>
                  <Typography variant="body1">
                    {formatDate(booking.endsAt)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Extension Hours
                  </Typography>
                  <Typography variant="body1">
                    {booking.extensionHour || 0} hours
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Tax Inclusive
                  </Typography>
                  <Typography variant="body1">
                    {booking.taxInclusive ? 'Yes' : 'No'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Vehicle Information */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Vehicle Information
              </Typography>
              {booking.BookingItems && booking.BookingItems.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Vehicle</TableCell>
                        <TableCell>Registration</TableCell>
                        <TableCell>Model</TableCell>
                        <TableCell>Rate</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Damage Amount</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {booking.BookingItems.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            {item.Vehicle?.registrationNumber || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {item.Vehicle?.registrationNumber || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {item.VehicleModel?.model || item.Vehicle?.VehicleModel?.model || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(item.Vehicle?.rate || item.rate)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={item.status || 'N/A'}
                              size="small"
                              color={statusColors[item.status] || 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            {formatCurrency(item.damageAmount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography>No vehicles assigned</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Financial Summary */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Financial Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Booking Total
                  </Typography>
                  <Typography variant="h6">
                    {formatCurrency(booking.bookingTotal)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Late Fee
                  </Typography>
                  <Typography variant="h6" color="error">
                    {formatCurrency(booking.lateFee)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Extension Fee
                  </Typography>
                  <Typography variant="h6">
                    {formatCurrency(booking.extensionFee)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Damage Amount
                  </Typography>
                  <Typography variant="h6" color="error">
                    {formatCurrency(booking.totalDamageAmount)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Discount
                  </Typography>
                  <Typography variant="h6" color="success.main">
                    -{formatCurrency(booking.discount)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Waived Amount
                  </Typography>
                  <Typography variant="h6" color="success.main">
                    -{formatCurrency(booking.waivedAmount)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Tax Amount
                  </Typography>
                  <Typography variant="h6">
                    {formatCurrency(booking.taxAmount)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Total Amount
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {formatCurrency(booking.total)}
                  </Typography>
                </Grid>
              </Grid>
              <Divider sx={{ my: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Amount Paid
                  </Typography>
                  <Typography variant="h6" color="success.main">
                    {formatCurrency(booking.paid)}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Outstanding Amount
                  </Typography>
                  <Typography variant="h6" color="error">
                    {formatCurrency(booking.due)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Action Buttons */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Actions
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <Button
                  variant="outlined"
                  startIcon={<Edit />}
                  onClick={() => setEditDialogOpen(true)}
                  fullWidth
                >
                  Edit Booking
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Payment />}
                  onClick={() => setPaymentDialogOpen(true)}
                  fullWidth
                  disabled={booking.paymentStatus === 'paid'}
                >
                  Add Payment
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Extension />}
                  onClick={() => setExtensionDialogOpen(true)}
                  fullWidth
                  disabled={booking.status === 'received' || booking.status === 'cancelled'}
                >
                  Extend Booking
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<MoneyOff />}
                  onClick={() => setWaiveDialogOpen(true)}
                  fullWidth
                >
                  Waive Amount
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Receipt />}
                  onClick={() => setTaxDialogOpen(true)}
                  fullWidth
                >
                  Update Tax
                </Button>
                <Button
                  variant="outlined"
                  color="success"
                  startIcon={<CheckCircle />}
                  onClick={handleCompleteBooking}
                  fullWidth
                  disabled={booking.status === 'received' || booking.status === 'cancelled'}
                >
                  Complete Booking
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Cancel />}
                  onClick={handleCancelBooking}
                  fullWidth
                  disabled={booking.status === 'received' || booking.status === 'cancelled'}
                >
                  Cancel Booking
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Payment History */}
        {booking.Payments && booking.Payments.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Payment History
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Reference</TableCell>
                        <TableCell>Category</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {booking.Payments.map((payment, index) => (
                        <TableRow key={index}>
                          <TableCell>{formatDate(payment.paidAt)}</TableCell>
                          <TableCell>{formatCurrency(payment.amount)}</TableCell>
                          <TableCell>
                            <Chip label={payment.type} size="small" />
                          </TableCell>
                          <TableCell>{payment.referenceNumber || 'N/A'}</TableCell>
                          <TableCell>{payment.IncomeCategory?.name || 'N/A'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Booking Extensions */}
        {booking.BookingExtensions && booking.BookingExtensions.length > 0 && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Booking Extensions
                </Typography>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Start Date</TableCell>
                        <TableCell>End Date</TableCell>
                        <TableCell>Extra Charge</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Created</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {booking.BookingExtensions.map((extension, index) => (
                        <TableRow key={index}>
                          <TableCell>{formatDate(extension.startsAt)}</TableCell>
                          <TableCell>{formatDate(extension.endsAt)}</TableCell>
                          <TableCell>{formatCurrency(extension.extraCharge)}</TableCell>
                          <TableCell>{formatCurrency(extension.amount)}</TableCell>
                          <TableCell>{formatDate(extension.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Edit Booking Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Booking</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Waived Amount"
                type="number"
                value={editForm.waivedAmount}
                onChange={(e) => setEditForm({ ...editForm, waivedAmount: e.target.value })}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Adjustment Amount"
                type="number"
                value={editForm.adjustmentAmount}
                onChange={(e) => setEditForm({ ...editForm, adjustmentAmount: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Discount"
                type="number"
                value={editForm.discount}
                onChange={(e) => setEditForm({ ...editForm, discount: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarks"
                multiline
                rows={3}
                value={editForm.remarks}
                onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditBooking} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Add Payment Dialog */}
      <Dialog open={paymentDialogOpen} onClose={() => setPaymentDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Payment</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Payment Type</InputLabel>
                <Select
                  value={paymentForm.type}
                  label="Payment Type"
                  onChange={(e) => setPaymentForm({ ...paymentForm, type: e.target.value })}
                >
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="online">Online</MenuItem>
                  <MenuItem value="card">Card</MenuItem>
                  <MenuItem value="upi">UPI</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reference Number"
                value={paymentForm.referenceNumber}
                onChange={(e) => setPaymentForm({ ...paymentForm, referenceNumber: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddPayment} variant="contained">Add Payment</Button>
        </DialogActions>
      </Dialog>

      {/* Extend Booking Dialog */}
      <Dialog open={extensionDialogOpen} onClose={() => setExtensionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Extend Booking</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Extension Hours"
                type="number"
                value={extensionForm.hours}
                onChange={(e) => setExtensionForm({ ...extensionForm, hours: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reason"
                multiline
                rows={3}
                value={extensionForm.reason}
                onChange={(e) => setExtensionForm({ ...extensionForm, reason: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExtensionDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleExtendBooking} variant="contained">Extend Booking</Button>
        </DialogActions>
      </Dialog>

      {/* Waive Amount Dialog */}
      <Dialog open={waiveDialogOpen} onClose={() => setWaiveDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Waive Amount</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Amount to Waive"
                type="number"
                value={waiveForm.amount}
                onChange={(e) => setWaiveForm({ ...waiveForm, amount: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Reason"
                multiline
                rows={3}
                value={waiveForm.reason}
                onChange={(e) => setWaiveForm({ ...waiveForm, reason: e.target.value })}
                required
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWaiveDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleWaiveAmount} variant="contained">Waive Amount</Button>
        </DialogActions>
      </Dialog>

      {/* Update Tax Dialog */}
      <Dialog open={taxDialogOpen} onClose={() => setTaxDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Tax Setting</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={taxForm.taxInclusive}
                  onChange={(e) => setTaxForm({ ...taxForm, taxInclusive: e.target.checked })}
                />
              }
              label="Tax Inclusive"
            />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {taxForm.taxInclusive 
                ? 'Tax is included in the displayed prices' 
                : 'Tax will be added on top of the displayed prices'
              }
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTaxDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleUpdateTax} variant="contained">Update Tax</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}