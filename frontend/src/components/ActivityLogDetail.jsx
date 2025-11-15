import React from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Chip, Paper,
  Divider, List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import {
  Person, Business, Schedule, Info, Warning, Error,
  CheckCircle, Visibility, GetApp, Edit, Delete, Add
} from '@mui/icons-material';

const ActivityLogDetail = ({ log }) => {
  if (!log) return null;

  const getActionIcon = (action) => {
    const iconMap = {
      CREATE: <Add color="success" />,
      UPDATE: <Edit color="warning" />,
      DELETE: <Delete color="error" />,
      LOGIN: <Person color="info" />,
      LOGOUT: <Person color="info" />,
      VIEW: <Visibility color="action" />,
      EXPORT: <GetApp color="secondary" />
    };
    return iconMap[action] || <Info />;
  };

  const getSeverityIcon = (severity) => {
    const iconMap = {
      LOW: <CheckCircle color="success" />,
      MEDIUM: <Warning color="warning" />,
      HIGH: <Error color="error" />,
      CRITICAL: <Error color="error" />
    };
    return iconMap[severity] || <Info />;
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatChanges = (changes) => {
    if (!changes) return null;
    try {
      const parsed = typeof changes === 'string' ? JSON.parse(changes) : changes;
      return parsed;
    } catch {
      return changes;
    }
  };

  const renderChangeComparison = (changes) => {
    const parsedChanges = formatChanges(changes);
    if (!parsedChanges) return null;

    const { before, after } = parsedChanges;

    return (
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle2" gutterBottom color="error">
            Before
          </Typography>
          <Paper sx={{ p: 2, backgroundColor: 'error.light', color: 'error.contrastText' }}>
            <pre style={{ 
              fontSize: '12px', 
              overflow: 'auto',
              margin: 0,
              whiteSpace: 'pre-wrap'
            }}>
              {before ? JSON.stringify(before, null, 2) : 'No previous data'}
            </pre>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Typography variant="subtitle2" gutterBottom color="success.main">
            After
          </Typography>
          <Paper sx={{ p: 2, backgroundColor: 'success.light', color: 'success.contrastText' }}>
            <pre style={{ 
              fontSize: '12px', 
              overflow: 'auto',
              margin: 0,
              whiteSpace: 'pre-wrap'
            }}>
              {after ? JSON.stringify(after, null, 2) : 'No new data'}
            </pre>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  return (
    <Box>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            {getActionIcon(log.action)}
            <Typography variant="h5">
              Activity Log #{log.id}
            </Typography>
            <Chip 
              label={log.action} 
              color={getActionColor(log.action)} 
            />
            <Chip 
              label={log.severity} 
              color={getSeverityColor(log.severity)} 
              variant="outlined"
            />
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <Info />
                  </ListItemIcon>
                  <ListItemText
                    primary="Entity"
                    secondary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2">{log.entity}</Typography>
                        {log.entityId && (
                          <Chip 
                            label={`ID: ${log.entityId}`} 
                            size="small" 
                            variant="outlined" 
                          />
                        )}
                      </Box>
                    }
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    <Schedule />
                  </ListItemIcon>
                  <ListItemText
                    primary="Timestamp"
                    secondary={formatDate(log.createdAt)}
                  />
                </ListItem>

                <ListItem>
                  <ListItemIcon>
                    {getSeverityIcon(log.severity)}
                  </ListItemIcon>
                  <ListItemText
                    primary="Severity Level"
                    secondary={log.severity}
                  />
                </ListItem>
              </List>
            </Grid>

            <Grid item xs={12} md={6}>
              <List>
                {log.User && (
                  <ListItem>
                    <ListItemIcon>
                      <Person />
                    </ListItemIcon>
                    <ListItemText
                      primary="User"
                      secondary={
                        <Box>
                          <Typography variant="body2">{log.User.name}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {log.User.email}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                )}

                {log.Branch && (
                  <ListItem>
                    <ListItemIcon>
                      <Business />
                    </ListItemIcon>
                    <ListItemText
                      primary="Branch"
                      secondary={
                        <Box>
                          <Typography variant="body2">{log.Branch.name}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            Code: {log.Branch.branchCode}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                )}
              </List>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {log.description && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Description
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body1">
              {log.description}
            </Typography>
          </CardContent>
        </Card>
      )}

      {log.changes && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Data Changes
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {renderChangeComparison(log.changes)}
          </CardContent>
        </Card>
      )}

      {log.metadata && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Technical Metadata
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
              <pre style={{ 
                fontSize: '12px', 
                overflow: 'auto',
                margin: 0,
                whiteSpace: 'pre-wrap'
              }}>
                {JSON.stringify(log.metadata, null, 2)}
              </pre>
            </Paper>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ActivityLogDetail;