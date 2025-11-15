import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, Card, CardContent, Grid,
  Chip, IconButton, Menu, MenuItem, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl,
  InputLabel, Select, CircularProgress, InputAdornment,
  Pagination
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { 
  Add, MoreVert, Edit, Visibility, Archive, 
  CheckCircle, Cancel, Business, Search, FilterList
} from '@mui/icons-material';
import { branchesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 25,
    total: 0,
    pages: 0
  });
  const [form, setForm] = useState({
    name: '',
    address: '',
    contact_name: '',
    contact_phone: '',
    payment_method: 'offline',
    qr_code_url: ''
  });

  const navigate = useNavigate();
  const { success, error } = useNotification();

  useEffect(() => {
    fetchBranches();
  }, [pagination.page, searchTerm, statusFilter]);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter && { status: statusFilter })
      };
      
      const response = await branchesAPI.getAll(params);
      setBranches(response.data);
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages
        }));
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
      error('Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await branchesAPI.create(form);
      success('Branch created successfully');
      setCreateDialogOpen(false);
      resetForm();
      fetchBranches();
    } catch (err) {
      console.error('Error creating branch:', err);
      error(err.response?.data?.message || 'Failed to create branch');
    }
  };

  const handleEdit = async () => {
    try {
      await branchesAPI.update(selectedBranch.id, form);
      success('Branch updated successfully');
      setEditDialogOpen(false);
      resetForm();
      fetchBranches();
    } catch (err) {
      console.error('Error updating branch:', err);
      error(err.response?.data?.message || 'Failed to update branch');
    }
  };

  const handleStatusChange = async (branchId, newStatus) => {
    try {
      await branchesAPI.updateStatus(branchId, newStatus);
      success(`Branch ${newStatus} successfully`);
      fetchBranches();
    } catch (err) {
      console.error('Error updating branch status:', err);
      error(err.response?.data?.message || 'Failed to update branch status');
    }
    setAnchorEl(null);
  };

  const resetForm = () => {
    setForm({
      name: '',
      address: '',
      contact_name: '',
      contact_phone: '',
      payment_method: 'offline',
      qr_code_url: ''
    });
    setSelectedBranch(null);
  };

  const openEditDialog = (branch) => {
    setSelectedBranch(branch);
    setForm({
      name: branch.name || '',
      address: branch.address || '',
      contact_name: branch.contact_name || '',
      contact_phone: branch.contact_phone || '',
      payment_method: branch.payment_method || 'offline',
      qr_code_url: branch.qr_code_url || ''
    });
    setEditDialogOpen(true);
    setAnchorEl(null);
  };

  const handleMenuClick = (event, branch) => {
    setSelectedBranch(branch);
    setAnchorEl(event.currentTarget);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'warning';
      case 'archived': return 'error';
      default: return 'default';
    }
  };

  const columns = [
    { field: 'branch_code', headerName: 'Code', width: 100 },
    { field: 'name', headerName: 'Name', width: 200 },
    { field: 'contact_name', headerName: 'Contact', width: 180 },
    { field: 'contact_phone', headerName: 'Phone', width: 140 },
    { field: 'payment_method', headerName: 'Payment', width: 120 },
    { 
      field: 'member_count', 
      headerName: 'Members', 
      width: 100,
      renderCell: (params) => params.value || 0
    },
    { 
      field: 'vehicle_count', 
      headerName: 'Vehicles', 
      width: 100,
      renderCell: (params) => params.value || 0
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={getStatusColor(params.value)}
          size="small"
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Box>
          <IconButton
            size="small"
            onClick={() => navigate(`/branches/${params.row.id}`)}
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

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Branches</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          New Branch
        </Button>
      </Box>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search branches..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  label="Status Filter"
                >
                  <MenuItem value="">All Statuses</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="archived">Archived</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterList />}
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('');
                  setPagination(prev => ({ ...prev, page: 1 }));
                }}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
        {loading ? (
  <Box display="flex" justifyContent="center" p={4}>
    <CircularProgress />
  </Box>
    ) : (
  <>
    <div style={{ height: 600, width: '100%' }}>
      <DataGrid
        rows={branches}
        columns={columns}
        pageSize={pagination.limit}
        rowsPerPageOptions={[25, 50, 100]}
        disableSelectionOnClick
        getRowId={(row) => row.id}
        hideFooterPagination
      />
    </div>

    {pagination.pages > 1 && (
      <Box display="flex" justifyContent="center" mt={2}>
        <Pagination
          count={pagination.pages}
          page={pagination.page}
          onChange={(e, page) =>
            setPagination((prev) => ({ ...prev, page }))
          }
          color="primary"
        />
      </Box>
    )}
  </>
)}
        </CardContent>
      </Card>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => navigate(`/branches/${selectedBranch?.id}`)}>
          <Visibility sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={() => openEditDialog(selectedBranch)}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        {selectedBranch?.status === 'active' && (
          <MenuItem onClick={() => handleStatusChange(selectedBranch.id, 'inactive')}>
            <Cancel sx={{ mr: 1 }} /> Deactivate
          </MenuItem>
        )}
        {selectedBranch?.status === 'inactive' && (
          <MenuItem onClick={() => handleStatusChange(selectedBranch.id, 'active')}>
            <CheckCircle sx={{ mr: 1 }} /> Activate
          </MenuItem>
        )}
        <MenuItem onClick={() => handleStatusChange(selectedBranch?.id, 'archived')}>
          <Archive sx={{ mr: 1 }} /> Archive
        </MenuItem>
      </Menu>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Branch</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Branch Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                fullWidth
                multiline
                rows={2}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact Name"
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact Phone"
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  label="Payment Method"
                >
                  <MenuItem value="offline">Offline</MenuItem>
                  <MenuItem value="online">Online</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="QR Code URL"
                value={form.qr_code_url}
                onChange={(e) => setForm({ ...form, qr_code_url: e.target.value })}
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Branch</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                label="Branch Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                fullWidth
                multiline
                rows={2}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact Name"
                value={form.contact_name}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact Phone"
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  label="Payment Method"
                >
                  <MenuItem value="offline">Offline</MenuItem>
                  <MenuItem value="online">Online</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="QR Code URL"
                value={form.qr_code_url}
                onChange={(e) => setForm({ ...form, qr_code_url: e.target.value })}
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEdit} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
