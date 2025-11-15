import { dashboardAPI, branchesAPI, vehiclesAPI, financesAPI, paymentsAPI } from './api';
import dummyDataService from './dummyDataService';

/**
 * Dashboard Analytics Service
 * Provides comprehensive analytics and real-time metrics for the enhanced dashboard
 */
class DashboardAnalyticsService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Get cached data or fetch new data
   */
  async getCachedData(key, fetchFunction, forceRefresh = false) {
    const now = Date.now();
    const cached = this.cache.get(key);
    
    if (!forceRefresh && cached && (now - cached.timestamp) < this.cacheTimeout) {
      return cached.data;
    }
    
    try {
      const data = await fetchFunction();
      this.cache.set(key, { data, timestamp: now });
      return data;
    } catch (error) {
      console.error(`Error fetching ${key}:`, error);
      // Return cached data if available, even if expired
      return cached ? cached.data : null;
    }
  }

  /**
   * Get comprehensive dashboard statistics
   */
  async getDashboardStats(forceRefresh = false) {
    // Use dummy data if enabled
    if (dummyDataService.isEnabledMode()) {
      const dummyData = dummyDataService.getDummyData();
      return dummyData?.dashboardStats || {};
    }

    return this.getCachedData('dashboard-stats', async () => {
      const response = await dashboardAPI.getStats();
      return response.data;
    }, forceRefresh);
  }

  /**
   * Get branch performance comparison data
   */
  async getBranchPerformanceData(timeRange = '30d', forceRefresh = false) {
    // Use dummy data if enabled
    if (dummyDataService.isEnabledMode()) {
      const dummyData = dummyDataService.getDummyData();
      return dummyData?.branchPerformance || [];
    }

    return this.getCachedData(`branch-performance-${timeRange}`, async () => {
      const branchesResponse = await branchesAPI.getAll();
      const branches = Array.isArray(branchesResponse.data) ? branchesResponse.data : [];
      
      const days = this.getTimeRangeDays(timeRange);
      
      const performanceData = await Promise.all(
        branches.map(async (branch) => {
          try {
            const response = await branchesAPI.getPerformance(branch.id, days);
            const data = response.data;
            
            return {
              id: branch.id,
              name: branch.name,
              revenue: data.revenueThisPeriod || 0,
              expenses: data.expensesThisPeriod || 0,
              profit: (data.revenueThisPeriod || 0) - (data.expensesThisPeriod || 0),
              bookings: data.bookingsThisPeriod || 0,
              utilization: data.vehicleUtilization || 0,
              profitMargin: data.revenueThisPeriod > 0 
                ? ((data.revenueThisPeriod - data.expensesThisPeriod) / data.revenueThisPeriod) * 100 
                : 0
            };
          } catch (error) {
            console.warn(`Error fetching performance for branch ${branch.id}:`, error);
            return {
              id: branch.id,
              name: branch.name,
              revenue: 0,
              expenses: 0,
              profit: 0,
              bookings: 0,
              utilization: 0,
              profitMargin: 0
            };
          }
        })
      );
      
      return performanceData;
    }, forceRefresh);
  }

  /**
   * Get fleet utilization analytics
   */
  async getFleetUtilizationData(forceRefresh = false) {
    // Use dummy data if enabled
    if (dummyDataService.isEnabledMode()) {
      const dummyData = dummyDataService.getDummyData();
      return dummyData?.fleetUtilization || {};
    }

    return this.getCachedData('fleet-utilization', async () => {
      const [vehiclesResponse, dashboardStats] = await Promise.all([
        vehiclesAPI.getAll(),
        this.getDashboardStats()
      ]);
      
      const vehicles = Array.isArray(vehiclesResponse.data) ? vehiclesResponse.data : [];
      const totalVehicles = vehicles.length;
      const activeBookings = dashboardStats?.activeBookings || 0;
      
      // Calculate vehicle status distribution
      const statusCounts = vehicles.reduce((acc, vehicle) => {
        const status = vehicle.status || 'available';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});
      
      const availableVehicles = statusCounts.available || 0;
      const maintenanceVehicles = statusCounts.maintenance || 0;
      const repairVehicles = statusCounts.repair || 0;
      const bookedVehicles = activeBookings;
      
      const utilizationRate = totalVehicles > 0 ? (bookedVehicles / totalVehicles) * 100 : 0;
      
      return {
        totalVehicles,
        utilizationRate,
        availableVehicles,
        bookedVehicles,
        maintenanceVehicles,
        repairVehicles,
        statusDistribution: [
          { name: 'Available', value: availableVehicles, color: '#10b981' },
          { name: 'Booked', value: bookedVehicles, color: '#3b82f6' },
          { name: 'Maintenance', value: maintenanceVehicles, color: '#f59e0b' },
          { name: 'Repair', value: repairVehicles, color: '#ef4444' }
        ]
      };
    }, forceRefresh);
  }

  /**
   * Get revenue and expense trend data
   */
  async getRevenueTrendData(timeRange = '30d', forceRefresh = false) {
    // Use dummy data if enabled
    if (dummyDataService.isEnabledMode()) {
      const dummyData = dummyDataService.getDummyData();
      return dummyData?.revenueData || [];
    }

    return this.getCachedData(`revenue-trend-${timeRange}`, async () => {
      const { startDate, endDate } = this.getDateRange(timeRange);
      
      // Generate daily data points
      const days = [];
      const currentDate = new Date(startDate);
      
      while (currentDate <= endDate) {
        const dateStr = currentDate.toISOString().split('T')[0];
        
        try {
          // Fetch revenue and expense data for each day
          const [revenueResponse, expenseResponse] = await Promise.all([
            financesAPI.getExpenses({
              type: 'income',
              startsAt: dateStr,
              endsAt: dateStr
            }),
            financesAPI.getExpenses({
              type: 'expense',
              startsAt: dateStr,
              endsAt: dateStr
            })
          ]);
          
          const revenue = revenueResponse.data.metrics?.totalRevenue || 0;
          const expenses = expenseResponse.data.metrics?.thisMonthExpense || 0;
          
          days.push({
            date: dateStr,
            revenue,
            expenses,
            profit: revenue - expenses
          });
        } catch (error) {
          // If API call fails, add zero values
          days.push({
            date: dateStr,
            revenue: 0,
            expenses: 0,
            profit: 0
          });
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      return days;
    }, forceRefresh);
  }

  /**
   * Get expense breakdown data
   */
  async getExpenseBreakdownData(timeRange = '30d', forceRefresh = false) {
    // Use dummy data if enabled
    if (dummyDataService.isEnabledMode()) {
      const dummyData = dummyDataService.getDummyData();
      return dummyData?.expenseBreakdown || [];
    }

    return this.getCachedData(`expense-breakdown-${timeRange}`, async () => {
      const { startDate, endDate } = this.getDateRange(timeRange);
      
      try {
        const response = await financesAPI.getExpenses({
          type: 'expense',
          startsAt: startDate.toISOString().split('T')[0],
          endsAt: endDate.toISOString().split('T')[0]
        });
        
        const expenses = response.data.expenses || [];
        
        // Group expenses by category
        const categoryTotals = expenses.reduce((acc, expense) => {
          const category = expense.category?.name || 'Other';
          acc[category] = (acc[category] || 0) + (expense.amount || 0);
          return acc;
        }, {});
        
        // Convert to chart data format
        const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];
        const breakdownData = Object.entries(categoryTotals).map(([name, value], index) => ({
          name,
          value,
          color: colors[index % colors.length]
        }));
        
        return breakdownData;
      } catch (error) {
        console.warn('Error fetching expense breakdown:', error);
        // Return mock data if API fails
        return [
          { name: 'Maintenance', value: 35000, color: '#667eea' },
          { name: 'Fuel', value: 25000, color: '#764ba2' },
          { name: 'Insurance', value: 15000, color: '#f093fb' },
          { name: 'Repairs', value: 20000, color: '#f5576c' },
          { name: 'Other', value: 10000, color: '#4facfe' }
        ];
      }
    }, forceRefresh);
  }

  /**
   * Get system alerts and notifications
   */
  async getSystemAlerts(forceRefresh = false) {
    // Use dummy data if enabled
    if (dummyDataService.isEnabledMode()) {
      const dummyData = dummyDataService.getDummyData();
      return dummyData?.alerts || [];
    }

    return this.getCachedData('system-alerts', async () => {
      const alerts = [];
      
      try {
        // Get vehicles for certificate expiry checks
        const vehiclesResponse = await vehiclesAPI.getAll();
        const vehicles = Array.isArray(vehiclesResponse.data) ? vehiclesResponse.data : [];
        
        // Check for certificate expiries
        const currentDate = new Date();
        vehicles.forEach(vehicle => {
          // Check pollution certificate
          if (vehicle.pollutionDue) {
            const pollutionDue = new Date(vehicle.pollutionDue);
            const daysUntilExpiry = Math.ceil((pollutionDue - currentDate) / (1000 * 60 * 60 * 24));
            
            if (daysUntilExpiry <= 0) {
              alerts.push({
                type: 'error',
                title: 'Certificate Expired',
                message: `Vehicle ${vehicle.registrationNumber} pollution certificate has expired`,
                action: `/vehicles/${vehicle.id}`,
                priority: 'high'
              });
            } else if (daysUntilExpiry <= 30) {
              alerts.push({
                type: 'warning',
                title: 'Certificate Expiring',
                message: `Vehicle ${vehicle.registrationNumber} pollution certificate expires in ${daysUntilExpiry} days`,
                action: `/vehicles/${vehicle.id}`,
                priority: 'medium'
              });
            }
          }
          
          // Check insurance certificate
          if (vehicle.insuranceDue) {
            const insuranceDue = new Date(vehicle.insuranceDue);
            const daysUntilExpiry = Math.ceil((insuranceDue - currentDate) / (1000 * 60 * 60 * 24));
            
            if (daysUntilExpiry <= 0) {
              alerts.push({
                type: 'error',
                title: 'Insurance Expired',
                message: `Vehicle ${vehicle.registrationNumber} insurance has expired`,
                action: `/vehicles/${vehicle.id}`,
                priority: 'high'
              });
            } else if (daysUntilExpiry <= 30) {
              alerts.push({
                type: 'warning',
                title: 'Insurance Expiring',
                message: `Vehicle ${vehicle.registrationNumber} insurance expires in ${daysUntilExpiry} days`,
                action: `/vehicles/${vehicle.id}`,
                priority: 'medium'
              });
            }
          }
        });
        
        // Check branch performance
        const branchPerformance = await this.getBranchPerformanceData('30d');
        branchPerformance.forEach(branch => {
          if (branch.profit < 0) {
            alerts.push({
              type: 'warning',
              title: 'Branch Performance',
              message: `Branch ${branch.name} is operating at a loss`,
              action: `/branches/${branch.id}`,
              priority: 'medium'
            });
          }
          
          if (branch.utilization < 30) {
            alerts.push({
              type: 'info',
              title: 'Low Utilization',
              message: `Branch ${branch.name} has low vehicle utilization (${branch.utilization.toFixed(1)}%)`,
              action: `/branches/${branch.id}`,
              priority: 'low'
            });
          }
        });
        
        // Sort alerts by priority
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        alerts.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        
        return alerts.slice(0, 10); // Limit to 10 alerts
      } catch (error) {
        console.warn('Error generating system alerts:', error);
        return [];
      }
    }, forceRefresh);
  }

  /**
   * Get real-time metrics
   */
  async getRealTimeMetrics() {
    try {
      // Fetch fresh data without caching for real-time updates
      const [dashboardStats, fleetUtilization] = await Promise.all([
        dashboardAPI.getStats(),
        this.getFleetUtilizationData(true)
      ]);
      
      return {
        timestamp: new Date().toISOString(),
        activeBookings: dashboardStats.data?.activeBookings || 0,
        availableVehicles: fleetUtilization.availableVehicles,
        utilizationRate: fleetUtilization.utilizationRate,
        totalRevenue: dashboardStats.data?.totalRevenue || 0
      };
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
      return null;
    }
  }

  /**
   * Helper method to get date range based on time range string
   */
  getDateRange(timeRange) {
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }
    
    return { startDate, endDate };
  }

  /**
   * Helper method to get number of days from time range string
   */
  getTimeRangeDays(timeRange) {
    switch (timeRange) {
      case '7d': return 7;
      case '30d': return 30;
      case '90d': return 90;
      case '1y': return 365;
      default: return 30;
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Clear specific cache entry
   */
  clearCacheEntry(key) {
    this.cache.delete(key);
  }
}

// Export singleton instance
export default new DashboardAnalyticsService();