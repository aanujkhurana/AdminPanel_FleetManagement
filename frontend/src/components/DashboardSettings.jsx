import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormGroup,
  FormControlLabel,
  Switch,
  Typography,
  Box,
  Divider,
  IconButton
} from '@mui/material';
import { Close as CloseIcon, Settings as SettingsIcon } from '@mui/icons-material';

const WIDGET_TYPES = {
  OPERATIONAL_STATS: 'operational_stats',
  FINANCIAL_OVERVIEW: 'financial_overview',
  BRANCH_PERFORMANCE: 'branch_performance',
  FLEET_UTILIZATION: 'fleet_utilization',
  REVENUE_CHART: 'revenue_chart',
  EXPENSE_BREAKDOWN: 'expense_breakdown',
  RECENT_ACTIVITY: 'recent_activity',
  ALERTS: 'alerts'
};

const WIDGET_LABELS = {
  [WIDGET_TYPES.OPERATIONAL_STATS]: 'Operational Statistics',
  [WIDGET_TYPES.FINANCIAL_OVERVIEW]: 'Financial Overview',
  [WIDGET_TYPES.BRANCH_PERFORMANCE]: 'Branch Performance Comparison',
  [WIDGET_TYPES.FLEET_UTILIZATION]: 'Fleet Utilization Analytics',
  [WIDGET_TYPES.REVENUE_CHART]: 'Revenue & Expense Trends',
  [WIDGET_TYPES.EXPENSE_BREAKDOWN]: 'Expense Breakdown',
  [WIDGET_TYPES.RECENT_ACTIVITY]: 'Recent Activity',
  [WIDGET_TYPES.ALERTS]: 'System Alerts'
};

const WIDGET_DESCRIPTIONS = {
  [WIDGET_TYPES.OPERATIONAL_STATS]: 'Display key operational metrics like branches, vehicles, and bookings',
  [WIDGET_TYPES.FINANCIAL_OVERVIEW]: 'Show financial dashboard with revenue, expenses, and profit metrics',
  [WIDGET_TYPES.BRANCH_PERFORMANCE]: 'Compare performance metrics across different branches',
  [WIDGET_TYPES.FLEET_UTILIZATION]: 'Analyze vehicle utilization rates and fleet status',
  [WIDGET_TYPES.REVENUE_CHART]: 'Visualize revenue and expense trends over time',
  [WIDGET_TYPES.EXPENSE_BREAKDOWN]: 'Show expense distribution by category',
  [WIDGET_TYPES.RECENT_ACTIVITY]: 'Display recent system activity and user actions',
  [WIDGET_TYPES.ALERTS]: 'Show important system alerts and notifications'
};

export default function DashboardSettings({ 
  open, 
  onClose, 
  enabledWidgets, 
  onWidgetToggle,
  onSave 
}) {
  const [localSettings, setLocalSettings] = useState(enabledWidgets);

  const handleToggle = (widgetType) => {
    setLocalSettings(prev => ({
      ...prev,
      [widgetType]: !prev[widgetType]
    }));
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  const handleReset = () => {
    const defaultSettings = Object.keys(WIDGET_TYPES).reduce((acc, key) => {
      acc[WIDGET_TYPES[key]] = true;
      return acc;
    }, {});
    setLocalSettings(defaultSettings);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          minHeight: '60vh'
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        pb: 1
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <SettingsIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6" component="div">
            Dashboard Settings
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <Divider />
      
      <DialogContent sx={{ pt: 3 }}>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Customize your dashboard by enabling or disabling widgets. Changes will be saved automatically.
        </Typography>
        
        <FormGroup>
          {Object.entries(WIDGET_TYPES).map(([key, widgetType]) => (
            <Box key={widgetType} sx={{ mb: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={localSettings[widgetType] || false}
                    onChange={() => handleToggle(widgetType)}
                    color="primary"
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {WIDGET_LABELS[widgetType]}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {WIDGET_DESCRIPTIONS[widgetType]}
                    </Typography>
                  </Box>
                }
                sx={{ 
                  alignItems: 'flex-start',
                  '& .MuiFormControlLabel-label': {
                    mt: 0.5
                  }
                }}
              />
            </Box>
          ))}
        </FormGroup>
      </DialogContent>
      
      <Divider />
      
      <DialogActions sx={{ p: 3, justifyContent: 'space-between' }}>
        <Button 
          onClick={handleReset}
          color="secondary"
          variant="outlined"
        >
          Reset to Default
        </Button>
        
        <Box>
          <Button 
            onClick={onClose}
            sx={{ mr: 1 }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            variant="contained"
            color="primary"
          >
            Save Changes
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}