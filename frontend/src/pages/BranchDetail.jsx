import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Card, CardContent, Grid, Chip, Button,
  Tabs, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, CircularProgress,
  FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { 
  ArrowBack, Edit, PersonAdd, Delete, Business,
  DirectionsCar, People, Settings, Analytics
} from '@mui/icons-material';
import { branchesAPI } from '../services/api';
import { useNotification } from '../components/NotificationProvider';
import BranchSettings from '../components/BranchSettings';
import BranchAnalytics from '../components/BranchAnalytics';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`branch-tabpanel-${index}`}
      aria-labelledby={`branch-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function BranchDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState(null);
  const [members, setMembers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const { success, error } = useNotification();

  useEffect(() => {
    fetchBranchDetails();
  }, [id]);

  const fetchBranchDetails = async () => {
    try {
      setLoading(true);
      const response = await branchesAPI.getById(id);
      const { branch: branchData, members: membersData, vehicles: vehiclesData } = response.data;
      
      setBranch(branchData || {});
      setMembers(Array.isArray(membersData) ? membersData : []);
      setVehicles(Array.isArray(vehiclesData) ? vehiclesData : []);
    } catch (err) {
      console.error('Error fetching branch details:', err);
      error('Failed to load branch details');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async () => {
    try {
      await branchesAPI.inviteMember(id, inviteEmail, inviteRole);
      success('Invitation sent successfully');
      setInviteDialogOpen(false);
      setInviteEmail('');
      setInviteRole('staff');
      fetchBranchDetails();
    } catch (err) {
      console.error('Error inviting member:', err);
      error(err.response?.data?.message || 'Failed to send invitation');
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        await branchesAPI.removeMember(id, memberId);
        success('Member removed successfully');
        fetchBranchDetails();
      } catch (err) {
        console.error('Error removing member:', err);
        error(err.response?.data?.message || 'Failed to remove member');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'warning';
      case 'archived': return 'error';
      default: return 'default';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!branch) {
    return (
      <Box>
        <Typography variant="h6">Branch not found</Typography>
        <Button onClick={() => navigate('/branches')} startIcon={<ArrowBack />}>
          Back to Branches
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={() => navigate('/branches')} sx={{ mr: 1 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {branch.name} ({branch.branch_code})
        </Typography>
        <Chip
          label={branch.status}
          color={getStatusColor(branch.status)}
          sx={{ mr: 2 }}
        />
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={() => navigate('/branches')} // Would navigate to edit form
        >
          Edit
        </Button>
      </Box>

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Branch Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Branch Code
                  </Typography>
                  <Typography variant="body1">{branch.branch_code}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Payment Method
                  </Typography>
                  <Typography variant="body1">{branch.payment_method}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">
                    Address
                  </Typography>
                  <Typography variant="body1">{branch.address}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Contact Name
                  </Typography>
                  <Typography variant="body1">{branch.contact_name}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="textSecondary">
                    Contact Phone
                  </Typography>
                  <Typography variant="body1">{branch.contact_phone}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="textSecondary">
                    Created
                  </Typography>
                  <Typography variant="body1">{formatDate(branch.created_at)}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <People sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4">{members.length}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Members
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <DirectionsCar sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h4">{vehicles.length}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    Vehicles
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
            <Tab label="Members" icon={<People />} />
            <Tab label="Vehicles" icon={<DirectionsCar />} />
            <Tab label="Settings" icon={<Settings />} />
            <Tab label="Analytics" icon={<Analytics />} />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Branch Members</Typography>
            <Button
              variant="contained"
              startIcon={<PersonAdd />}
              onClick={() => setInviteDialogOpen(true)}
            >
              Invite Member
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Invited Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {members.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No members found
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell>{member.email}</TableCell>
                      <TableCell>
                        <Chip 
                          label={member.role} 
                          size="small" 
                          color={member.role === 'admin' ? 'primary' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={member.status} 
                          size="small" 
                          color={member.status === 'active' ? 'success' : 'warning'}
                        />
                      </TableCell>
                      <TableCell>{formatDate(member.invited_at)}</TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveMember(member.id)}
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Branch Vehicles</Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/vehicles')}
            >
              Manage Vehicles
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Model</TableCell>
                  <TableCell>Registration</TableCell>
                  <TableCell>Year</TableCell>
                  <TableCell>Hourly Rate</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vehicles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No vehicles found
                    </TableCell>
                  </TableRow>
                ) : (
                  vehicles.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                      <TableCell>{vehicle.model_name}</TableCell>
                      <TableCell>{vehicle.reg_number}</TableCell>
                      <TableCell>{vehicle.year}</TableCell>
                      <TableCell>₹{vehicle.hourly_rate}</TableCell>
                      <TableCell>
                        <Chip
                          label={vehicle.status}
                          color={vehicle.status === 'active' ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <BranchSettings 
            branch={branch} 
            onUpdate={fetchBranchDetails}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <BranchAnalytics branchId={id} />
        </TabPanel>
      </Card>

      {/* Invite Member Dialog */}
      <Dialog open={inviteDialogOpen} onClose={() => setInviteDialogOpen(false)}>
        <DialogTitle>Invite Member</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                autoFocus
                label="Email Address"
                type="email"
                fullWidth
                variant="outlined"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  label="Role"
                >
                  <MenuItem value="staff">Staff</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleInviteMember} variant="contained">
            Send Invite
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}