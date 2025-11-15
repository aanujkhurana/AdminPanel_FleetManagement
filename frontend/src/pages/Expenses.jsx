import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Button,
  TextField,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tooltip,
  Stack,
  Fab
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  Add as AddIcon,
  AttachFile as AttachFileIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { financesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    categoryId: '',
    vehicleId: '',
    startDate: '',
    endDate: ''
  });
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    categoryId: '',
    vehicleId: '',
    paidAt: '',
    documents: []
  });
  const [showFilters, setShowFilters] = useState(false);
  const { showNotification } = useNotification();

  useEffect(() => {
    fetchExpenseCategories();
    fetchExpenses();
  }, [pagination.page, pagination.limit, filters]);

  const fetchExpenseCategories = async () => {
    try {
      const response = await financesAPI.getExpenseCategories();
      setCategories(response.data);
    } catch (error) {
      showNotification('Failed to fetch expense categories', 'error');
      console.error('Error fetching categories:', error);
    }
  };

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        type: 'expense', // Required by the backend
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, value]) => value !== '')
        )
      };
      
      const response = await financesAPI.getExpenses(params);
      setExpenses(response.data.expenses || []);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination?.total || 0,
        totalPages: response.data.pagination?.totalPages || 0
      }));
    } catch (error) {
      showNotification('Failed to fetch expenses', 'error');
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (event, newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      categoryId: '',
      vehicleId: '',
      startDate: '',
      endDate: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const resetForm = () => {
    setExpenseForm({
      description: '',
      amount: '',
      categoryId: '',
      vehicleId: '',
      paidAt: '',
      documents: []
    });
  };

  const handleCreate = () => {
    resetForm();
    setCreateDialogOpen(true);
  };

  const handleEdit = async (expense) => {
    try {
      const response = await financesAPI.getExpenseById(expense.id);
      const expenseData = response.data;
      setSelectedExpense(expenseData);
      setExpenseForm({
        description: expenseData.description || '',
        amount: expenseData.amount?.toString() || '',
        categoryId: expenseData.categoryId || '',
        vehicleId: expenseData.vehicleId || '',
        paidAt: expenseData.paidAt ? new Date(expenseData.paidAt).toISOString().split('T')[0] : '',
        documents: []
      });
      setEditDialogOpen(true);
    } catch (error) {
      showNotification('Failed to fetch expense details', 'error');
    }
  };

  const handleView = async (expense) => {
    try {
      const response = await financesAPI.getExpenseById(expense.id);
      setSelectedExpense(response.data);
      setViewDialogOpen(true);
    } catch (error) {
      showNotification('Failed to fetch expense details', 'error');
    }
  };

  const handleDelete = (expense) => {
    setSelectedExpense(expense);
    setDeleteDialogOpen(true);
  };

  const handleCreateSubmit = async () => {
    try {
      const formData = {
        description: expenseForm.description,
        amount: parseFloat(expenseForm.amount),
        categoryId: parseInt(expenseForm.categoryId),
        vehicleId: expenseForm.vehicleId ? parseInt(expenseForm.vehicleId) : undefined,
        paidAt: expenseForm.paidAt || undefined,
        documents: expenseForm.documents
      };

      await financesAPI.createExpense(formData);
      showNotification('Expense created successfully', 'success');
      setCreateDialogOpen(false);
      resetForm();
      fetchExpenses();
    } catch (error) {
      showNotification(error.message || 'Failed to create expense', 'error');
    }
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

      await financesAPI.updateExpense(selectedExpense.id, formData);
      showNotification('Expense updated successfully', 'success');
      setEditDialogOpen(false);
      fetchExpenses();
    } catch (error) {
      showNotification(error.message || 'Failed to update expense', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await financesAPI.deleteExpense(selectedExpense.id);
      showNotification('Expense deleted successfully', 'success');
      setDeleteDialogOpen(false);
      fetchExpenses();
    } catch (error) {
      showNotification(error.message || 'Failed to delete expense', 'error');
    }
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    setExpenseForm(prev => ({ ...prev, documents: files }));
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || 'Unknown';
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
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Expense Management
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<FilterIcon />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Add Expense
          </Button>
        </Stack>
      </Box>

      {/* Filters */}
      {showFilters && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={filters.categoryId}
                    label="Category"
                    onChange={(e) => handleFilterChange('categoryId', e.target.value)}
                  >
                    <MenuItem value="">All Categories</MenuItem>
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Vehicle ID"
                  value={filters.vehicleId}
                  onChange={(e) => handleFilterChange('vehicleId', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Start Date"
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="End Date"
                  value={filters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={clearFilters}
                >
                  Clear
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Expenses Table */}
      <Card>
        <CardContent>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Expense ID</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Vehicle</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Date Paid</TableCell>
                  <TableCell>Documents</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      Loading expenses...
                    </TableCell>
                  </TableRow>
                ) : expenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      No expenses found
                    </TableCell>
                  </TableRow>
                ) : (
                  expenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>#{expense.id}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200 }}>
                          {expense.description || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={expense.category?.name || 'Unknown'}
                          color="primary"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {expense.registrationNumber || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium" color="error">
                          {formatCurrency(expense.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {formatDate(expense.createdAt)}
                      </TableCell>
                      <TableCell>
                        {expense.Documents && expense.Documents.length > 0 ? (
                          <Chip
                            icon={<AttachFileIcon />}
                            label={`${expense.Documents.length} file(s)`}
                            size="small"
                            variant="outlined"
                          />
                        ) : (
                          'No files'
                        )}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Tooltip title="View Details">
                            <IconButton
                              size="small"
                              onClick={() => window.location.href = `/expenses/${expense.id}`}
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Expense">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(expense)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Expense">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(expense)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={pagination.totalPages}
                page={pagination.page}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Floating Action Button for Mobile */}
      <Fab
        color="primary"
        aria-label="add expense"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: { xs: 'flex', sm: 'none' }
        }}
        onClick={handleCreate}
      >
        <AddIcon />
      </Fab> 
     {/* Create Expense Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Expense</DialogTitle>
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
                  required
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
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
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
                  Upload Documents (Max 5 files)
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
                      Selected files: {expenseForm.documents.map(f => f.name).join(', ')}
                    </Typography>
                  </Box>
                )}
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleCreateSubmit} 
            variant="contained"
            disabled={!expenseForm.description || !expenseForm.amount || !expenseForm.categoryId}
          >
            Create Expense
          </Button>
        </DialogActions>
      </Dialog>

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

      {/* View Expense Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Expense Details</DialogTitle>
        <DialogContent>
          {selectedExpense && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Expense ID</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>#{selectedExpense.id}</Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">Description</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedExpense.description || 'N/A'}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">Amount</Typography>
                  <Typography variant="h6" color="error" sx={{ mb: 2 }}>
                    {formatCurrency(selectedExpense.amount)}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">Category</Typography>
                  <Chip
                    label={selectedExpense.Category?.name || 'Unknown'}
                    color="primary"
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Vehicle</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedExpense.Vehicle?.registrationNumber || 'N/A'}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">Date Paid</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedExpense.paidAt)}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">Created Date</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {formatDate(selectedExpense.createdAt)}
                  </Typography>
                  
                  <Typography variant="subtitle2" color="text.secondary">Documents</Typography>
                  {selectedExpense.Documents && selectedExpense.Documents.length > 0 ? (
                    <Box sx={{ mt: 1 }}>
                      {selectedExpense.Documents.map((doc, index) => (
                        <Chip
                          key={doc.id}
                          icon={<AttachFileIcon />}
                          label={`Document ${index + 1}`}
                          size="small"
                          sx={{ mr: 1, mb: 1 }}
                          clickable
                          onClick={() => window.open(doc.path, '_blank')}
                        />
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No documents attached
                    </Typography>
                  )}
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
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
            <strong>{selectedExpense && formatCurrency(selectedExpense.amount)}</strong>?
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

export default Expenses;