import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Switch,
  FormControlLabel, TextField, Button, Divider,
  Alert, CircularProgress, Chip, IconButton
} from '@mui/material';
import { Upload, Delete, CloudUpload } from '@mui/icons-material';
import { branchesAPI, uploadAPI } from '../services/api';
import { useNotification } from './NotificationProvider';

export default function BranchSettings({ branch, onUpdate }) {
  const [settings, setSettings] = useState({
    paymentMethods: {
      cash: true,
      online: false,
      card: false,
      upi: false
    },
    qrCodeUrl: '',
    autoApproveBookings: false,
    requireDeposit: true,
    depositAmount: 500,
    lateFeePerHour: 50,
    maxBookingDuration: 24,
    allowExtensions: true,
    notifications: {
      email: true,
      sms: false,
      push: true
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [qrCodeFile, setQrCodeFile] = useState(null);
  const [qrCodePreview, setQrCodePreview] = useState(null);
  const { success, error } = useNotification();

  useEffect(() => {
    if (branch?.settings) {
      setSettings(prev => ({ ...prev, ...branch.settings }));
    }
    if (branch?.qr_code_url) {
      setQrCodePreview(branch.qr_code_url);
    }
  }, [branch]);

  const handleSettingChange = (path, value) => {
    setSettings(prev => {
      const newSettings = { ...prev };
      const keys = path.split('.');
      let current = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newSettings;
    });
  };

  const handleQRCodeUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setQrCodeFile(file);
        const reader = new FileReader();
        reader.onload = (e) => setQrCodePreview(e.target.result);
        reader.readAsDataURL(file);
      } else {
        error('Please select a valid image file');
      }
    }
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      
      // Upload QR code if new file selected
      let qrCodeUrl = settings.qrCodeUrl;
      if (qrCodeFile) {
        const uploadResponse = await uploadAPI.single(qrCodeFile);
        qrCodeUrl = uploadResponse.data.url;
      }

      // Update branch with new settings
      await branchesAPI.update(branch.id, {
        ...branch,
        settings,
        qr_code_url: qrCodeUrl
      });

      success('Branch settings updated successfully');
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      console.error('Error updating branch settings:', err);
      error(err.response?.data?.message || 'Failed to update branch settings');
    } finally {
      setLoading(false);
    }
  };

  const removeQRCode = () => {
    setQrCodeFile(null);
    setQrCodePreview(null);
    setSettings(prev => ({ ...prev, qrCodeUrl: '' }));
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Branch Settings
      </Typography>

      <Grid container spacing={3}>
        {/* Payment Configuration */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Payment Configuration
              </Typography>
              
              <Box mb={2}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Accepted Payment Methods
                </Typography>
                {Object.entries(settings.paymentMethods).map(([method, enabled]) => (
                  <FormControlLabel
                    key={method}
                    control={
                      <Switch
                        checked={enabled}
                        onChange={(e) => handleSettingChange(`paymentMethods.${method}`, e.target.checked)}
                      />
                    }
                    label={method.charAt(0).toUpperCase() + method.slice(1)}
                  />
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.requireDeposit}
                        onChange={(e) => handleSettingChange('requireDeposit', e.target.checked)}
                      />
                    }
                    label="Require Security Deposit"
                  />
                </Grid>
                {settings.requireDeposit && (
                  <Grid item xs={12}>
                    <TextField
                      label="Deposit Amount (₹)"
                      type="number"
                      value={settings.depositAmount}
                      onChange={(e) => handleSettingChange('depositAmount', parseInt(e.target.value))}
                      fullWidth
                      size="small"
                    />
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* QR Code Management */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                QR Code for Online Payments
              </Typography>
              
              {qrCodePreview ? (
                <Box textAlign="center" mb={2}>
                  <img
                    src={qrCodePreview}
                    alt="QR Code"
                    style={{ maxWidth: '200px', maxHeight: '200px', border: '1px solid #ddd' }}
                  />
                  <Box mt={1}>
                    <IconButton color="error" onClick={removeQRCode}>
                      <Delete />
                    </IconButton>
                  </Box>
                </Box>
              ) : (
                <Box
                  border="2px dashed #ddd"
                  borderRadius={1}
                  p={3}
                  textAlign="center"
                  mb={2}
                >
                  <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body2" color="textSecondary">
                    Upload QR Code Image
                  </Typography>
                </Box>
              )}

              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="qr-code-upload"
                type="file"
                onChange={handleQRCodeUpload}
              />
              <label htmlFor="qr-code-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<Upload />}
                  fullWidth
                >
                  {qrCodePreview ? 'Change QR Code' : 'Upload QR Code'}
                </Button>
              </label>
            </CardContent>
          </Card>
        </Grid>

        {/* Booking Configuration */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Booking Configuration
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.autoApproveBookings}
                        onChange={(e) => handleSettingChange('autoApproveBookings', e.target.checked)}
                      />
                    }
                    label="Auto-approve Bookings"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    label="Late Fee per Hour (₹)"
                    type="number"
                    value={settings.lateFeePerHour}
                    onChange={(e) => handleSettingChange('lateFeePerHour', parseInt(e.target.value))}
                    fullWidth
                    size="small"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    label="Max Booking Duration (hours)"
                    type="number"
                    value={settings.maxBookingDuration}
                    onChange={(e) => handleSettingChange('maxBookingDuration', parseInt(e.target.value))}
                    fullWidth
                    size="small"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.allowExtensions}
                        onChange={(e) => handleSettingChange('allowExtensions', e.target.checked)}
                      />
                    }
                    label="Allow Booking Extensions"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Notification Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Notification Settings
              </Typography>
              
              <Box>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Notification Channels
                </Typography>
                {Object.entries(settings.notifications).map(([channel, enabled]) => (
                  <FormControlLabel
                    key={channel}
                    control={
                      <Switch
                        checked={enabled}
                        onChange={(e) => handleSettingChange(`notifications.${channel}`, e.target.checked)}
                      />
                    }
                    label={channel.charAt(0).toUpperCase() + channel.slice(1)}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box mt={3} display="flex" justifyContent="flex-end">
        <Button
          variant="contained"
          onClick={handleSaveSettings}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Saving...' : 'Save Settings'}
        </Button>
      </Box>
    </Box>
  );
}