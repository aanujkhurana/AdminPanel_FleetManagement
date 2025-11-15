import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  CardActions
} from '@mui/material';
import {
  Send,
  People,
  Message,
  Search,
  FilterList,
  Preview,
  Science as TestMode
} from '@mui/icons-material';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function SMSCampaignManager({ onRefresh }) {
  const { showNotification } = useApp();
  const [customers, setCustomers] = useState([]);
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sendingBulk, setSendingBulk] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  
  // Filters and search
  const [segment, setSegment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCustomers, setTotalCustomers] = useState(0);
  
  // SMS composition
  const [message, setMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [smsType, setSmsType] = useState('Promotional');
  
  // Dialogs
  const [previewDialog, setPreviewDialog] = useState(false);
  const [testDialog, setTestDialog] = useState(false);
  const [testPhoneNumber, setTestPhoneNumber] = useState('');
  const [bulkSendDialog, setBulkSendDialog] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchTemplates();
  }, [segment, searchTerm, page, rowsPerPage]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/sms/customers', {
        params: {
          segment,
          search: searchTerm,
          page: page + 1,
          limit: rowsPerPage
        }
      });
      
      if (response.data.success) {
        setCustomers(response.data.data.customers);
        setTotalCustomers(response.data.data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      showNotification('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/sms/templates');
      if (response.data.success) {
        setTemplates(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedCustomers(customers.map(customer => customer.id));
    } else {
      setSelectedCustomers([]);
    }
  };

  const handleSelectCustomer = (customerId) => {
    setSelectedCustomers(prev => {
      if (prev.includes(customerId)) {
        return prev.filter(id => id !== customerId);
      } else {
        return [...prev, customerId];
      }
    });
  };

  const handleTemplateSelect = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setMessage(template.message);
      setSelectedTemplate(templateId);
    }
  };

  const handleTestSMS = async () => {
    if (!testPhoneNumber || !message) {
      showNotification('Phone number and message are required', 'error');
      return;
    }

    try {
      setSendingTest(true);
      const response = await api.post('/sms/test', {
        phoneNumber: testPhoneNumber,
        message,
        smsType
      });

      if (response.data.success) {
        showNotification('Test SMS sent successfully!', 'success');
        setTestDialog(false);
        setTestPhoneNumber('');
      }
    } catch (error) {
      console.error('Error sending test SMS:', error);
      showNotification(error.response?.data?.error || 'Failed to send test SMS', 'error');
    } finally {
      setSendingTest(false);
    }
  };

  const handleBulkSMS = async () => {
    if (selectedCustomers.length === 0) {
      showNotification('Please select at least one customer', 'error');
      return;
    }

    if (!message) {
      showNotification('Message is required', 'error');
      return;
    }

    try {
      setSendingBulk(true);
      const response = await api.post('/sms/bulk', {
        customerIds: selectedCustomers,
        message,
        smsType,
        templateId: selectedTemplate
      });

      if (response.data.success) {
        const { totalSent, totalFailed } = response.data.data;
        showNotification(
          `SMS campaign completed! Sent: ${totalSent}, Failed: ${totalFailed}`,
          totalFailed === 0 ? 'success' : 'warning'
        );
        setBulkSendDialog(false);
        setSelectedCustomers([]);
        setMessage('');
        setSelectedTemplate('');
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      console.error('Error sending bulk SMS:', error);
      showNotification(error.response?.data?.error || 'Failed to send bulk SMS', 'error');
    } finally {
      setSendingBulk(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getSegmentLabel = (segment) => {
    switch (segment) {
      case 'recent': return 'Recent Customers';
      case 'active': return 'Active Customers';
      case 'inactive': return 'Inactive Customers';
      default: return 'All Customers';
    }
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {/* SMS Composition */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: 'fit-content' }}>
            <Typography variant="h6" gutterBottom>
              Compose SMS
            </Typography>
            
            {/* Template Selection */}
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Select Template</InputLabel>
              <Select
                value={selectedTemplate}
                onChange={(e) => handleTemplateSelect(e.target.value)}
                label="Select Template"
              >
                <MenuItem value="">
                  <em>Custom Message</em>
                </MenuItem>
                {templates.map((template) => (
                  <MenuItem key={template.id} value={template.id}>
                    {template.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Message Input */}
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your SMS message here..."
              sx={{ mb: 2 }}
              helperText={`${message.length}/160 characters`}
            />

            {/* SMS Type */}
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>SMS Type</InputLabel>
              <Select
                value={smsType}
                onChange={(e) => setSmsType(e.target.value)}
                label="SMS Type"
              >
                <MenuItem value="Promotional">Promotional</MenuItem>
                <MenuItem value="Transactional">Transactional</MenuItem>
              </Select>
            </FormControl>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<TestMode />}
                onClick={() => setTestDialog(true)}
                disabled={!message}
              >
                Test SMS
              </Button>
              <Button
                variant="outlined"
                startIcon={<Preview />}
                onClick={() => setPreviewDialog(true)}
                disabled={!message}
              >
                Preview
              </Button>
              <Button
                variant="contained"
                startIcon={<Send />}
                onClick={() => setBulkSendDialog(true)}
                disabled={!message || selectedCustomers.length === 0}
                fullWidth
                sx={{ mt: 1 }}
              >
                Send to {selectedCustomers.length} Customer{selectedCustomers.length !== 1 ? 's' : ''}
              </Button>
            </Box>
          </Paper>

          {/* Templates */}
          <Paper sx={{ p: 3, mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Quick Templates
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {templates.map((template) => (
                <Card key={template.id} variant="outlined" sx={{ cursor: 'pointer' }}>
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography variant="subtitle2" gutterBottom>
                      {template.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {template.message}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ pt: 0 }}>
                    <Button 
                      size="small" 
                      onClick={() => handleTemplateSelect(template.id)}
                    >
                      Use Template
                    </Button>
                  </CardActions>
                </Card>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Customer Selection */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Customer Targeting
              </Typography>
              <Chip 
                label={`${selectedCustomers.length} selected`}
                color={selectedCustomers.length > 0 ? 'primary' : 'default'}
              />
            </Box>

            {/* Filters */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Segment</InputLabel>
                <Select
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  label="Segment"
                >
                  <MenuItem value="all">All Customers</MenuItem>
                  <MenuItem value="recent">Recent (30 days)</MenuItem>
                  <MenuItem value="active">Active Bookings</MenuItem>
                  <MenuItem value="inactive">Inactive (90+ days)</MenuItem>
                </Select>
              </FormControl>

              <TextField
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                }}
                sx={{ flexGrow: 1, maxWidth: 300 }}
              />
            </Box>

            {/* Customer Table */}
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={selectedCustomers.length > 0 && selectedCustomers.length < customers.length}
                        checked={customers.length > 0 && selectedCustomers.length === customers.length}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Phone Number</TableCell>
                    <TableCell>Total Bookings</TableCell>
                    <TableCell>Last Booking</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <CircularProgress />
                      </TableCell>
                    </TableRow>
                  ) : customers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No customers found
                      </TableCell>
                    </TableRow>
                  ) : (
                    customers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedCustomers.includes(customer.id)}
                            onChange={() => handleSelectCustomer(customer.id)}
                          />
                        </TableCell>
                        <TableCell>{customer.name}</TableCell>
                        <TableCell>{customer.phoneNumber}</TableCell>
                        <TableCell>{customer.totalBookings}</TableCell>
                        <TableCell>
                          {customer.lastBooking 
                            ? new Date(customer.lastBooking).toLocaleDateString()
                            : 'Never'
                          }
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[10, 25, 50]}
              component="div"
              count={totalCustomers}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        </Grid>
      </Grid>

      {/* Test SMS Dialog */}
      <Dialog open={testDialog} onClose={() => setTestDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Send Test SMS</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Phone Number"
            value={testPhoneNumber}
            onChange={(e) => setTestPhoneNumber(e.target.value)}
            placeholder="Enter phone number"
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Message Preview"
            value={message}
            InputProps={{ readOnly: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTestDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleTestSMS} 
            variant="contained"
            disabled={sendingTest}
            startIcon={sendingTest ? <CircularProgress size={20} /> : <Send />}
          >
            {sendingTest ? 'Sending...' : 'Send Test'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewDialog} onClose={() => setPreviewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Message Preview</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            This is how your message will appear to recipients
          </Alert>
          <Paper sx={{ p: 2, backgroundColor: 'grey.100' }}>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {message}
            </Typography>
          </Paper>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Character count: {message.length}/160 | SMS Type: {smsType}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Send Confirmation Dialog */}
      <Dialog open={bulkSendDialog} onClose={() => setBulkSendDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Confirm Bulk SMS</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            You are about to send SMS to {selectedCustomers.length} customer{selectedCustomers.length !== 1 ? 's' : ''}. 
            This action cannot be undone.
          </Alert>
          <Typography variant="subtitle2" gutterBottom>Message:</Typography>
          <Paper sx={{ p: 2, backgroundColor: 'grey.100', mb: 2 }}>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {message}
            </Typography>
          </Paper>
          <Typography variant="body2" color="text.secondary">
            SMS Type: {smsType} | Recipients: {selectedCustomers.length}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkSendDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleBulkSMS} 
            variant="contained"
            color="primary"
            disabled={sendingBulk}
            startIcon={sendingBulk ? <CircularProgress size={20} /> : <Send />}
          >
            {sendingBulk ? 'Sending...' : 'Send SMS'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}