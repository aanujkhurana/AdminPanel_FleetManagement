import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Pagination, Grid, CircularProgress, Collapse, IconButton,
  FormControl, InputLabel, Select, MenuItem, Tabs, Tab, Dialog,
  DialogTitle, DialogContent, DialogActions, Paper, Divider,
  Alert, Tooltip, Badge
} from '@mui/material';
import {
  ExpandMore, ExpandLess, FilterList, Analytics, Download,
  Visibility, Search, Clear, TrendingUp, Person, Business
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { logsAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 25,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    action: '',
    entity: '',
    userId: '',
    branchId: '',
    severity: '',
    startDate: null,
    endDate: null,
    search: '',
  });
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [selectedTab, setSelectedTab] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [detailDialog, setDetailDialog] = useState({ open: false, log: null });
  const [exportLoading, setExportLoading] = useState(false);
  const { error, success } = useNotification();

  useEffect(() => {
    fetchLogs();
    if (selectedTab === 1) {
      fetchAnalytics();
    }
  }, [pagination.page, selectedTab]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };

      // Remove empty filters and format dates
      Object.keys(params).forEach(key => {
        if (!params[key] || params[key] === '') delete params[key];
      });

      if (params.startDate) {
        params.startDate = params.startDate.toISOString();
      }
      if (params.endDate) {
        params.endDate = params.endDate.toISOString();
      }

      const response = await logsAPI.getAll(params);
      const { logs: fetchedLogs, pagination: paginationData } = response.data;

      setLogs(fetchedLogs);
      setPagination(prev => ({ ...prev, ...paginationData }));
    } catch (err) {
      console.error('Error fetching logs:', err);
      error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const params = {};
      
      if (filters.startDate) params.startDate = filters.startDate.toISOString();
      if (filters.endDate) params.endDate = filters.endDate.toISOString();
      if (filters.branchId) params.branchId = filters.branchId;

      const response = await logsAPI.getAnalytics(params);
      setAnalytics(response.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      error('Failed to load analytics');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchLogs();
    if (selectedTab === 1) {
      fetchAnalytics();
    }
  };

  const handleClearFilters = () => {
    setFilters({
      action: '',
      entity: '',
      userId: '',
      branchId: '',
      severity: '',
      startDate: null,
      endDate: null,
      search: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (event, newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const toggleRowExpansion = (logId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(logId)) {
      newExpanded.delete(logId);
    } else {
      newExpanded.add(logId);
    }
    setExpandedRows(newExpanded);
  };

  const handleViewDetails = async (logId) => {
    try {
      const response = await logsAPI.getById(logId);
      setDetailDialog({ open: true, log: response.data });
    } catch (err) {
      console.error('Error fetching log details:', err);
      error('Failed to load log details');
    }
  };

  const handleExport = async (format = 'csv') => {
    try {
      setExportLoading(true);
      const params = { format, ...filters };
      
      // Remove empty filters and format dates
      Object.keys(params).forEach(key => {
        if (!params[key] || params[key] === '') delete params[key];
      });

      if (params.startDate) params.startDate = params.startDate.toISOString();
      if (params.endDate) params.endDate = params.endDate.toISOString();

      const response = await logsAPI.export(params);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `activity_logs_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      success(`Activity logs exported successfully as ${format.toUpperCase()}`);
    } catch (err) {
      console.error('Error exporting logs:', err);
      error('Failed to export activity logs');
    } finally {
      setExportLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getActionColor = (action) => {
    const actionMap = {
      CREATE: 'success',
      UPDATE: 'warning',
      DELETE: 'error',
      LOGIN: 'info',
      LOGOUT: 'info',
      VIEW: 'default',
      EXPORT: 'secondary'
    };
    return actionMap[action] || 'default';
  };

  const getSeverityColor = (severity) => {
    const severityMap = {
      LOW: 'success',
      MEDIUM: 'warning',
      HIGH: 'error',
      CRITICAL: 'error'
    };
    return severityMap[severity] || 'default';
  };

  const formatChanges = (changes) => {
    if (!changes) return 'No changes recorded';
    try {
      const parsed = typeof changes === 'string' ? JSON.parse(changes) : changes;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return changes.toString();
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">
            Activity Logs
          </Typography>
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => handleExport('csv')}
              disabled={exportLoading}
            >
              Export CSV
            </Button>
            <Button
              variant="outlined"
              startIcon={<Download />}
              onClick={() => handleExport('json')}
              disabled={exportLoading}
            >
              Export JSON
            </Button>
          </Box>
        </Box>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" display="flex" alignItems="center" gap={1}>
                <FilterList />
                Advanced Filters
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Clear />}
                onClick={handleClearFilters}
                size="small"
              >
                Clear All
              </Button>
            </Box>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <TextField
                  label="Search"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  fullWidth
                  size="small"
                  placeholder="Search description, entity..."
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Action</InputLabel>
                  <Select
                    value={filters.action}
                    onChange={(e) => handleFilterChange('action', e.target.value)}
                    label="Action"
                  >
                    <MenuItem value="">All Actions</MenuItem>
                    <MenuItem value="CREATE">Create</MenuItem>
                    <MenuItem value="UPDATE">Update</MenuItem>
                    <MenuItem value="DELETE">Delete</MenuItem>
                    <MenuItem value="LOGIN">Login</MenuItem>
                    <MenuItem value="LOGOUT">Logout</MenuItem>
                    <MenuItem value="VIEW">View</MenuItem>
                    <MenuItem value="EXPORT">Export</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Entity</InputLabel>
                  <Select
                    value={filters.entity}
                    onChange={(e) => handleFilterChange('entity', e.target.value)}
                    label="Entity"
                  >
                    <MenuItem value="">All Entities</MenuItem>
                    <MenuItem value="Booking">Booking</MenuItem>
                    <MenuItem value="Vehicle">Vehicle</MenuItem>
                    <MenuItem value="Customer">Customer</MenuItem>
                    <MenuItem value="Payment">Payment</MenuItem>
                    <MenuItem value="Maintenance">Maintenance</MenuItem>
                    <MenuItem value="Repair">Repair</MenuItem>
                    <MenuItem value="Expense">Expense</MenuItem>
                    <MenuItem value="Branch">Branch</MenuItem>
                    <MenuItem value="User">User</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Severity</InputLabel>
                  <Select
                    value={filters.severity}
                    onChange={(e) => handleFilterChange('severity', e.target.value)}
                    label="Severity"
                  >
                    <MenuItem value="">All Severities</MenuItem>
                    <MenuItem value="LOW">Low</MenuItem>
                    <MenuItem value="MEDIUM">Medium</MenuItem>
                    <MenuItem value="HIGH">High</MenuItem>
                    <MenuItem value="CRITICAL">Critical</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="Start Date"
                  value={filters.startDate}
                  onChange={(date) => handleFilterChange('startDate', date)}
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="End Date"
                  value={filters.endDate}
                  onChange={(date) => handleFilterChange('endDate', date)}
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <Box display="flex" gap={1}>
                  <Button
                    variant="contained"
                    onClick={handleSearch}
                    disabled={loading}
                    startIcon={<Search />}
                    fullWidth
                  >
                    Search & Filter
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={selectedTab} onChange={handleTabChange}>
              <Tab 
                label={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Badge badgeContent={pagination.total} color="primary" max={999}>
                      Activity Logs
                    </Badge>
                  </Box>
                } 
              />
              <Tab 
                label={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Analytics />
                    Analytics
                  </Box>
                } 
              />
            </Tabs>
          </Box>

          <CardContent>
            {selectedTab === 0 && (
              <>
                {loading ? (
                  <Box display="flex" justifyContent="center" p={4}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell width="50px"></TableCell>
                            <TableCell>Action</TableCell>
                            <TableCell>Entity</TableCell>
                            <TableCell>User</TableCell>
                            <TableCell>Branch</TableCell>
                            <TableCell>Severity</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell width="100px">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {logs.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={8} align="center">
                                <Alert severity="info">
                                  No activity logs found matching your criteria
                                </Alert>
                              </TableCell>
                            </TableRow>
                          ) : (
                            logs.map((log) => (
                              <React.Fragment key={log.id}>
                                <TableRow hover>
                                  <TableCell>
                                    <IconButton
                                      size="small"
                                      onClick={() => toggleRowExpansion(log.id)}
                                    >
                                      {expandedRows.has(log.id) ? <ExpandLess /> : <ExpandMore />}
                                    </IconButton>
                                  </TableCell>
                                  <TableCell>
                                    <Chip
                                      label={log.action}
                                      color={getActionColor(log.action)}
                                      size="small"
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Box display="flex" alignItems="center" gap={1}>
                                      <Typography variant="body2">{log.entity}</Typography>
                                      {log.entityId && (
                                        <Chip 
                                          label={log.entityId} 
                                          size="small" 
                                          variant="outlined" 
                                        />
                                      )}
                                    </Box>
                                  </TableCell>
                                  <TableCell>
                                    {log.User ? (
                                      <Box display="flex" alignItems="center" gap={1}>
                                        <Person fontSize="small" />
                                        <Box>
                                          <Typography variant="body2">{log.User.name}</Typography>
                                          <Typography variant="caption" color="textSecondary">
                                            {log.User.email}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    ) : (
                                      <Typography variant="body2" color="textSecondary">
                                        System
                                      </Typography>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    {log.Branch ? (
                                      <Box display="flex" alignItems="center" gap={1}>
                                        <Business fontSize="small" />
                                        <Box>
                                          <Typography variant="body2">{log.Branch.name}</Typography>
                                          <Typography variant="caption" color="textSecondary">
                                            {log.Branch.branch_code}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    ) : (
                                      <Typography variant="body2" color="textSecondary">
                                        -
                                      </Typography>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    <Chip
                                      label={log.severity}
                                      color={getSeverityColor(log.severity)}
                                      size="small"
                                      variant="outlined"
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Typography variant="body2">
                                      {formatDate(log.createdAt)}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Tooltip title="View Details">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleViewDetails(log.id)}
                                      >
                                        <Visibility />
                                      </IconButton>
                                    </Tooltip>
                                  </TableCell>
                                </TableRow>
                                <TableRow>
                                  <TableCell colSpan={8} sx={{ p: 0 }}>
                                    <Collapse in={expandedRows.has(log.id)}>
                                      <Box sx={{ p: 2, backgroundColor: 'grey.50' }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                          Description:
                                        </Typography>
                                        <Typography variant="body2" sx={{ mb: 2 }}>
                                          {log.description || 'No description available'}
                                        </Typography>
                                        
                                        {log.changes && (
                                          <>
                                            <Typography variant="subtitle2" gutterBottom>
                                              Changes:
                                            </Typography>
                                            <Paper sx={{ p: 1, backgroundColor: 'white' }}>
                                              <pre style={{ 
                                                fontSize: '12px', 
                                                overflow: 'auto',
                                                margin: 0,
                                                whiteSpace: 'pre-wrap'
                                              }}>
                                                {formatChanges(log.changes)}
                                              </pre>
                                            </Paper>
                                          </>
                                        )}
                                      </Box>
                                    </Collapse>
                                  </TableCell>
                                </TableRow>
                              </React.Fragment>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {pagination.pages > 1 && (
                      <Box display="flex" justifyContent="center" mt={3}>
                        <Pagination
                          count={pagination.pages}
                          page={pagination.page}
                          onChange={handlePageChange}
                          color="primary"
                        />
                      </Box>
                    )}
                  </>
                )}
              </>
            )}

            {selectedTab === 1 && (
              <>
                {analyticsLoading ? (
                  <Box display="flex" justifyContent="center" p={4}>
                    <CircularProgress />
                  </Box>
                ) : analytics ? (
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
                          <TrendingUp />
                          Actions Distribution
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {analytics.actionCounts.map((item) => (
                          <Box key={item.action} display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Chip label={item.action} color={getActionColor(item.action)} size="small" />
                            <Typography variant="body2" fontWeight="bold">
                              {item.count}
                            </Typography>
                          </Box>
                        ))}
                      </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Entity Activity
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {analytics.entityCounts.map((item) => (
                          <Box key={item.entity} display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="body2">{item.entity}</Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {item.count}
                            </Typography>
                          </Box>
                        ))}
                      </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Severity Levels
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {analytics.severityCounts.map((item) => (
                          <Box key={item.severity} display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Chip label={item.severity} color={getSeverityColor(item.severity)} size="small" variant="outlined" />
                            <Typography variant="body2" fontWeight="bold">
                              {item.count}
                            </Typography>
                          </Box>
                        ))}
                      </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Most Active Users
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        {analytics.activeUsers.slice(0, 5).map((item) => (
                          <Box key={item.userId} display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                            <Box>
                              <Typography variant="body2">{item.user?.name || 'Unknown'}</Typography>
                              <Typography variant="caption" color="textSecondary">
                                {item.user?.email}
                              </Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold">
                              {item.count}
                            </Typography>
                          </Box>
                        ))}
                      </Paper>
                    </Grid>
                  </Grid>
                ) : (
                  <Alert severity="info">
                    Click "Search & Filter" to load analytics data
                  </Alert>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Activity Detail Dialog */}
        <Dialog
          open={detailDialog.open}
          onClose={() => setDetailDialog({ open: false, log: null })}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Activity Log Details
          </DialogTitle>
          <DialogContent>
            {detailDialog.log && (
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>Action</Typography>
                  <Chip 
                    label={detailDialog.log.action} 
                    color={getActionColor(detailDialog.log.action)} 
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>Severity</Typography>
                  <Chip 
                    label={detailDialog.log.severity} 
                    color={getSeverityColor(detailDialog.log.severity)} 
                    variant="outlined"
                    sx={{ mb: 2 }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>Description</Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {detailDialog.log.description || 'No description available'}
                  </Typography>
                </Grid>
                {detailDialog.log.changes && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>Changes</Typography>
                    <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                      <pre style={{ 
                        fontSize: '12px', 
                        overflow: 'auto',
                        margin: 0,
                        whiteSpace: 'pre-wrap'
                      }}>
                        {formatChanges(detailDialog.log.changes)}
                      </pre>
                    </Paper>
                  </Grid>
                )}
                {detailDialog.log.metadata && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>Metadata</Typography>
                    <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                      <pre style={{ 
                        fontSize: '12px', 
                        overflow: 'auto',
                        margin: 0,
                        whiteSpace: 'pre-wrap'
                      }}>
                        {JSON.stringify(detailDialog.log.metadata, null, 2)}
                      </pre>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailDialog({ open: false, log: null })}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}