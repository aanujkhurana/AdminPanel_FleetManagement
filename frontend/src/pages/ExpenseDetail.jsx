import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Chip,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Stack,
  Paper
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AttachFile as AttachFileIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { financesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

const ExpenseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expense, setExpense] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    categoryId: '',
    vehicleId: '',
    paidAt: '',
    documents: []
  });
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchExpenseCategories();
    fetchExpenseDetail();
  }, [id]);

  const fetchExpenseCategories = async () => {
    try {
      const response = await financesAPI.getExpenseCategories();
      setCategories(response.data);
    } catch (error) {
      showNotification('Failed to fetch expense categories', 'error');
    }
  };

  const fetchExpenseDetail = async () => {
    try {
      setLoading(true);
      const response = await financesAPI.getExpenseById(id);
      setExpense(response.data);
    } catch (error) {
      showNotification('Failed to fetch expense details', 'error');
      navigate('/expenses');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setExpenseForm({
      description: expense.description || '',
      amount: expense.amount?.toString() || '',
      categoryId: expense.categoryId || '',
      vehicleId: expense.vehicleId || '',
      paidAt: expense.paidAt ? new Date(expense.paidAt).toISOString().split('T')[0] : '',
      documents: []
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async () => {
    try {
      const formData = {
        description: expenseForm.description,
        amount: parseFloat(expenseForm.amount),
        categoryId: parseInt(expenseForm.categoryId),
        vehicleId: expenseForm.vehicleId ? parseInt(expenseForm.vehicleId) : undefined,
        paidAt: expenseForm.paidAt || undefined,
        documents: expenseForm.documents
      };

      await financesAPI.updateExpense(expense.id, formData);
      showNotification('Expense updated successfully', 'success');
      setEditDialogOpen(false);
      fetchExpenseDetail();
    } catch (error) {
      showNotification(error.message || 'Failed to update expense', 'error');
    }
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await financesAPI.deleteExpense(expense.id);
      showNotification('Expense deleted successfully', 'success');
      navigate('/expenses');
    } catch (error) {
      showNotification(error.message || 'Failed to delete expense', 'error');
    }
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    setExpenseForm(prev => ({ ...prev, documents: files }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading expense details...</Typography>
      </Box>
    );
  }

  if (!expense) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Expense not found</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/expenses')}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" component="h1">
            Expense #{expense.id}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={handleEdit}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDelete}
          >
            Delete
          </Button>
        </Stack>
      </Box>

      {/* Expense Details */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Expense Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {expense.description || 'N/A'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Amount
                  </Typography>
                  <Typography variant="h5" color="error" sx={{ mb: 2 }}>
                    {formatCurrency(expense.amount)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Category
                  </Typography>
                  <Chip
                    label={expense.Category?.name || 'Unknown'}
                    color="primary"
                    sx={{ mb: 2 }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Vehicle
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {expense.Vehicle?.registrationNumber || 'N/A'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Date Paid
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(expense.paidAt)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Created Date
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDateTime(expense.createdAt)}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Last Updated
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDateTime(expense.updatedAt)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Documents
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              {expense.Documents && expense.Documents.length > 0 ? (
                <Stack spacing={1}>
                  {expense.Documents.map((doc, index) => (
                    <Paper
                      key={doc.id}
                      sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AttachFileIcon color="primary" />
                        <Typography variant="body2">
                          Document {index + 1}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={() => window.open(doc.path, '_blank')}
                      >
                        <DownloadIcon />
                      </IconButton>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No documents attached
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Edit Expense Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Expense</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, description: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Amount"
                  type="number"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={expenseForm.categoryId}
                    label="Category"
                    onChange={(e) => setExpenseForm(prev => ({ ...prev, categoryId: e.target.value }))}
                  >
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Vehicle ID (Optional)"
                  type="number"
                  value={expenseForm.vehicleId}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, vehicleId: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Date Paid"
                  value={expenseForm.paidAt}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, paidAt: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<AttachFileIcon />}
                  fullWidth
                >
                  Upload Additional Documents (Max 5 files)
                  <input
                    type="file"
                    hidden
                    multiple
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={handleFileChange}
                  />
                </Button>
                {expenseForm.documents.length > 0 && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      New files: {expenseForm.documents.map(f => f.name).join(', ')}
                    </Typography>
                  </Box>
                )}
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSubmit} variant="contained">
            Update Expense
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone. All associated documents will also be deleted.
          </Alert>
          <Typography>
            Are you sure you want to delete this expense of{' '}
            <strong>{formatCurrency(expense.amount)}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete Expense
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExpenseDetail;