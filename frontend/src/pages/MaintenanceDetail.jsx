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
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip,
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
} from '@mui/icons-material';
import { maintenanceAPI, vehiclesAPI, uploadAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function MaintenanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  
  const [maintenance, setMaintenance] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadDialog, setUploadDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Fetch maintenance details
  const fetchMaintenanceDetails = async () => {
    try {
      setLoading(true);
      // Since there's no direct maintenance detail endpoint, we'll get it from vehicle maintenances
      // First, we need to find which vehicle this maintenance belongs to
      // For now, we'll use the existing maintenance API and filter by ID
      const response = await maintenanceAPI.getAll({ limit: 1000 });
      const maintenanceRecord = response.data.maintenances?.find(m => m.id === parseInt(id));
      
      if (!maintenanceRecord) {
        throw new Error('Maintenance record not found');
      }
      
      setMaintenance(maintenanceRecord);
      
      // Fetch vehicle details
      if (maintenanceRecord.vehicleId) {
        const vehicleResponse = await vehiclesAPI.getById(maintenanceRecord.vehicleId);
        setVehicle(vehicleResponse.data);
      }
      
      // Initialize edit data
      setEditData({
        engineOil: maintenanceRecord.engineOil || 0,
        brakeOil: maintenanceRecord.brakeOil || 0,
        gearOil: maintenanceRecord.gearOil || 0,
        batteryReplacement: maintenanceRecord.batteryReplacement || 0,
        brakePads: maintenanceRecord.brakePads || 0,
        filterReplacement: maintenanceRecord.filterReplacement || 0,
        washing: maintenanceRecord.washing || 0,
      });
    } catch (error) {
      console.error('Error fetching maintenance details:', error);
      showNotification('Failed to fetch maintenance details', 'error');
      navigate('/maintenances');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMaintenanceDetails();
    }
  }, [id]);

  const handleEditToggle = () => {
    setEditMode(!editMode);
    if (editMode) {
      // Reset edit data when canceling
      setEditData({
        engineOil: maintenance.engineOil || 0,
        brakeOil: maintenance.brakeOil || 0,
        gearOil: maintenance.gearOil || 0,
        batteryReplacement: maintenance.batteryReplacement || 0,
        brakePads: maintenance.brakePads || 0,
        filterReplacement: maintenance.filterReplacement || 0,
        washing: maintenance.washing || 0,
      });
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await maintenanceAPI.update(id, editData);
      showNotification('Maintenance record updated successfully', 'success');
      setEditMode(false);
      fetchMaintenanceDetails();
    } catch (error) {
      console.error('Error updating maintenance:', error);
      showNotification('Failed to update maintenance record', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }));
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;
    
    try {
      setUploading(true);
      await maintenanceAPI.uploadDocument(id, selectedFile);
      showNotification('Document uploaded successfully', 'success');
      setUploadDialog(false);
      setSelectedFile(null);
      fetchMaintenanceDetails();
    } catch (error) {
      console.error('Error uploading file:', error);
      showNotification('Failed to upload document', 'error');
    } finally {
      setUploading(false);
    }
  };

  const calculateTotalCost = (data = maintenance) => {
    if (!data) return 0;
    const costs = [
      data.engineOil,
      data.brakeOil,
      data.gearOil,
      data.batteryReplacement,
      data.brakePads,
      data.filterReplacement,
      data.washing,
    ];
    return costs.reduce((sum, cost) => sum + (parseFloat(cost) || 0), 0);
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

  const maintenanceServices = [
    { key: 'engineOil', label: 'Engine Oil', icon: '🛢️' },
    { key: 'brakeOil', label: 'Brake Oil', icon: '🔧' },
    { key: 'gearOil', label: 'Gear Oil', icon: '⚙️' },
    { key: 'batteryReplacement', label: 'Battery Replacement', icon: '🔋' },
    { key: 'brakePads', label: 'Brake Pads', icon: '🛑' },
    { key: 'filterReplacement', label: 'Filter Replacement', icon: '🔍' },
    { key: 'washing', label: 'Washing', icon: '🧽' },
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!maintenance) {
    return (
      <Box>
        <Alert severity="error">Maintenance record not found</Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/maintenances')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Maintenance Details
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
              <Typography variant="h6" gutterBottom>
                Basic Information
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Maintenance ID"
                    secondary={maintenance.id}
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
                    primary="Status"
                    secondary={
                      <Chip
                        label={maintenance.status}
                        color={getStatusColor(maintenance.status)}
                        size="small"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    }
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Date Created"
                    secondary={new Date(maintenance.createdAt).toLocaleString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Last Updated"
                    secondary={new Date(maintenance.updatedAt).toLocaleString()}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Cost Summary */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost Summary
              </Typography>
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h3" color="primary" gutterBottom>
                  ₹{calculateTotalCost(editMode ? editData : maintenance).toFixed(2)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Maintenance Cost
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Services and Costs */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Services and Costs
                </Typography>
                {!editMode && (
                  <Button
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    onClick={() => setUploadDialog(true)}
                  >
                    Upload Document
                  </Button>
                )}
              </Box>
              
              <Grid container spacing={2}>
                {maintenanceServices.map((service) => (
                  <Grid item xs={12} sm={6} md={4} key={service.key}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" sx={{ mb: 1 }}>
                        {service.icon}
                      </Typography>
                      <Typography variant="subtitle2" gutterBottom>
                        {service.label}
                      </Typography>
                      {editMode ? (
                        <TextField
                          type="number"
                          size="small"
                          value={editData[service.key]}
                          onChange={(e) => handleInputChange(service.key, e.target.value)}
                          InputProps={{
                            startAdornment: '₹',
                          }}
                          sx={{ width: '100px' }}
                        />
                      ) : (
                        <Typography variant="h6" color="primary">
                          ₹{(maintenance[service.key] || 0).toFixed(2)}
                        </Typography>
                      )}
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Documents */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Documents
              </Typography>
              {maintenance.Documents && maintenance.Documents.length > 0 ? (
                <List>
                  {maintenance.Documents.map((doc, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <AttachFileIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={`Document ${index + 1}`}
                        secondary={doc.type || 'Maintenance Document'}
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
      </Grid>

      {/* Upload Document Dialog */}
      <Dialog open={uploadDialog} onClose={() => setUploadDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Document</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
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