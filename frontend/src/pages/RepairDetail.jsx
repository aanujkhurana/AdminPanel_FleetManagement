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
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Build as BuildIcon,
  AttachFile as AttachFileIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  CalendarToday as CalendarIcon,
  MonetizationOn as MoneyIcon,
  Description as DescriptionIcon,
} from '@mui/icons-material';
import { repairsAPI, vehiclesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function RepairDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [repair, setRepair] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const repairTypes = [
    'Body',
    'Accessories', 
    'Mechanical',
    'Electrical',
    'Others'
  ];

  // Fetch repair details
  const fetchRepairDetails = async () => {
    try {
      setLoading(true);
      // Since there's no direct repair detail endpoint, we'll get it from the repairs list
      const response = await repairsAPI.getAll({ limit: 1000 });
      const repairRecord = response.data.repairs?.find(r => r.id === parseInt(id));
      
      if (!repairRecord) {
        throw new Error('Repair record not found');
      }
      
      setRepair(repairRecord);
      
      // Fetch vehicle details
      if (repairRecord.vehicleId) {
        const vehicleResponse = await vehiclesAPI.getById(repairRecord.vehicleId);
        setVehicle(vehicleResponse.data);
      }
      
      // Initialize edit data
      setEditData({
        repairType: repairRecord.repairType || '',
        repairCost: repairRecord.repairCost || 0,
        remarks: repairRecord.remarks || '',
      });
    } catch (error) {
      console.error('Error fetching repair details:', error);
      showNotification('Failed to fetch repair details', 'error');
      navigate('/repairs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchRepairDetails();
    }
  }, [id]);

  const handleEditToggle = () => {
    setEditMode(!editMode);
    if (editMode) {
      // Reset edit data when canceling
      setEditData({
        repairType: repair.repairType || '',
        repairCost: repair.repairCost || 0,
        remarks: repair.remarks || '',
      });
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Prepare data for update
      const updateData = {
        amount: parseFloat(editData.repairCost) || 0,
        description: editData.remarks || '',
      };

      await repairsAPI.update(id, updateData);
      showNotification('Repair record updated successfully', 'success');
      setEditMode(false);
      fetchRepairDetails();
    } catch (error) {
      console.error('Error updating repair:', error);
      showNotification('Failed to update repair record', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile || !repair.vehicleId) return;
    
    try {
      setUploading(true);
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('document', selectedFile);
      formData.append('type', 'Repair');
      formData.append('amount', editData.repairCost || 0);
      formData.append('remark', editData.remarks || '');

      // Use the vehicle repair endpoint to upload document
      await vehiclesAPI.addRepair(repair.vehicleId, formData);
      
      showNotification('Document uploaded successfully', 'success');
      setUploadDialog(false);
      setSelectedFile(null);
      fetchRepairDetails();
    } catch (error) {
      console.error('Error uploading file:', error);
      showNotification('Failed to upload document', 'error');
    } finally {
      setUploading(false);
    }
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!repair) {
    return (
      <Box>
        <Alert severity="error">Repair record not found</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/repairs')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Repair Details
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {editMode ? (
            <>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save'}
              </Button>
              <Button
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={handleEditToggle}
                disabled={saving}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={handleEditToggle}
            >
              Edit
            </Button>
          )}
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Basic Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <BuildIcon sx={{ mr: 1 }} />
                Basic Information
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Repair ID"
                    secondary={repair.id}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Vehicle"
                    secondary={vehicle?.registrationNumber || 'N/A'}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Repair Type"
                    secondary={
                      repair.repairType ? (
                        <Chip
                          label={repair.repairType}
                          color={getRepairTypeColor(repair.repairType)}
                          size="small"
                          variant="outlined"
                        />
                      ) : (
                        'Not specified'
                      )
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Status"
                    secondary={
                      <Chip
                        label={repair.status}
                        color={getStatusColor(repair.status)}
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Date Created"
                    secondary={new Date(repair.createdAt).toLocaleString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Last Updated"
                    secondary={new Date(repair.updatedAt).toLocaleString()}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost Information */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <MoneyIcon sx={{ mr: 1 }} />
                Cost Information
              </Typography>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                {editMode ? (
                  <TextField
                    type="number"
                    label="Repair Cost"
                    value={editData.repairCost}
                    onChange={(e) => handleInputChange('repairCost', e.target.value)}
                    InputProps={{
                      startAdornment: '₹',
                    }}
                    sx={{ mb: 2 }}
                    fullWidth
                  />
                ) : (
                  <>
                    <Typography variant="h3" color="primary" gutterBottom>
                      {formatCurrency(repair.repairCost)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Repair Cost
                    </Typography>
                  </>
                )}
              </Box>
              
              {repair.status === 'completed' && repair.repairCost > 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  This repair has been completed and the cost has been recorded in the system.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Repair Details */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <DescriptionIcon sx={{ mr: 1 }} />
                Repair Details
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  {editMode ? (
                    <TextField
                      select
                      label="Repair Type"
                      value={editData.repairType}
                      onChange={(e) => handleInputChange('repairType', e.target.value)}
                      fullWidth
                    >
                      {repairTypes.map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </TextField>
                  ) : (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Repair Type
                      </Typography>
                      {repair.repairType ? (
                        <Chip
                          label={repair.repairType}
                          color={getRepairTypeColor(repair.repairType)}
                          variant="outlined"
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not specified
                        </Typography>
                      )}
                    </Box>
                  )}
                </Grid>
                
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  {editMode ? (
                    <TextField
                      label="Remarks"
                      value={editData.remarks}
                      onChange={(e) => handleInputChange('remarks', e.target.value)}
                      multiline
                      rows={4}
                      fullWidth
                      placeholder="Enter repair details, issues found, parts replaced, etc."
                    />
                  ) : (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Remarks
                      </Typography>
                      <Typography variant="body1">
                        {repair.remarks || 'No remarks provided'}
                      </Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>

              {!editMode && (
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    onClick={() => setUploadDialog(true)}
                  >
                    Upload Document
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Documents */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <AttachFileIcon sx={{ mr: 1 }} />
                Documents
              </Typography>
              {repair.Documents && repair.Documents.length > 0 ? (
                <List>
                  {repair.Documents.map((doc, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <AttachFileIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={`Repair Document ${index + 1}`}
                        secondary={doc.type || 'Repair Document'}
                      />
                      <Tooltip title="Download">
                        <IconButton
                          onClick={() => window.open(doc.path, '_blank')}
                        >
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No documents uploaded
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Vehicle Information */}
        {vehicle && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Vehicle Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Registration Number
                    </Typography>
                    <Typography variant="body1" fontWeight="medium">
                      {vehicle.registrationNumber}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Model
                    </Typography>
                    <Typography variant="body1">
                      {vehicle.VehicleModel?.name || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Year
                    </Typography>
                    <Typography variant="body1">
                      {vehicle.year || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Color
                    </Typography>
                    <Typography variant="body1">
                      {vehicle.color || 'N/A'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Upload Document Dialog */}
      <Dialog open={uploadDialog} onClose={() => setUploadDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Repair Document</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Upload documents related to this repair (invoices, photos, reports, etc.)
            </Typography>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileSelect}
              style={{ width: '100%', padding: '10px' }}
            />
            {selectedFile && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                Selected: {selectedFile.name}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialog(false)}>Cancel</Button>
          <Button
            onClick={handleFileUpload}
            variant="contained"
            disabled={!selectedFile || uploading}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}