/**
 * Dummy Data Service
 * Generates realistic test data for dashboard analytics when no real data is available
 */

class DummyDataService {
  constructor() {
    this.isEnabled = localStorage.getItem('dummyDataEnabled') === 'true';
  }

  /**
   * Enable dummy data mode
   */
  enable() {
    this.isEnabled = true;
    localStorage.setItem('dummyDataEnabled', 'true');
    this.generateAndStoreDummyData();
  }

  /**
   * Disable dummy data mode
   */
  disable() {
    this.isEnabled = false;
    localStorage.setItem('dummyDataEnabled', 'false');
    this.clearDummyData();
  }

  /**
   * Check if dummy data is enabled
   */
  isEnabledMode() {
    return this.isEnabled;
  }

  /**
   * Generate and store all dummy data
   */
  generateAndStoreDummyData() {
    const dummyData = {
      dashboardStats: this.generateDashboardStats(),
      branchPerformance: this.generateBranchPerformance(),
      fleetUtilization: this.generateFleetUtilization(),
      revenueData: this.generateRevenueData(),
      expenseBreakdown: this.generateExpenseBreakdown(),
      alerts: this.generateAlerts(),
      recentLogs: this.generateRecentLogs(),
      branches: this.generateBranches(),
      vehicles: this.generateVehicles()
    };

    localStorage.setItem('dummyDashboardData', JSON.stringify(dummyData));
    return dummyData;
  }

  /**
   * Get stored dummy data
   */
  getDummyData() {
    if (!this.isEnabled) return null;
    
    const stored = localStorage.getItem('dummyDashboardData');
    if (stored) {
      return JSON.parse(stored);
    }
    
    return this.generateAndStoreDummyData();
  }

  /**
   * Clear all dummy data
   */
  clearDummyData() {
    localStorage.removeItem('dummyDashboardData');
  }

  /**
   * Generate dashboard statistics
   */
  generateDashboardStats() {
    return {
      totalCustomers: Math.floor(Math.random() * 500) + 100,
      totalVehicles: Math.floor(Math.random() * 50) + 20,
      totalBookings: Math.floor(Math.random() * 1000) + 200,
      activeBookings: Math.floor(Math.random() * 30) + 5,
      totalRevenue: Math.floor(Math.random() * 500000) + 100000,
      monthlyRevenue: Math.floor(Math.random() * 100000) + 20000
    };
  }

  /**
   * Generate branch performance data
   */
  generateBranchPerformance() {
    const branches = ['Downtown', 'Airport', 'Mall Plaza', 'City Center', 'Suburbs'];
    return branches.map((name, index) => {
      const revenue = Math.floor(Math.random() * 50000) + 10000;
      const expenses = Math.floor(Math.random() * 30000) + 5000;
      return {
        id: index + 1,
        name,
        revenue,
        expenses,
        profit: revenue - expenses,
        bookings: Math.floor(Math.random() * 100) + 20,
        utilization: Math.floor(Math.random() * 40) + 60,
        profitMargin: ((revenue - expenses) / revenue) * 100
      };
    });
  }

  /**
   * Generate fleet utilization data
   */
  generateFleetUtilization() {
    const totalVehicles = 45;
    const bookedVehicles = Math.floor(Math.random() * 20) + 10;
    const maintenanceVehicles = Math.floor(Math.random() * 5) + 2;
    const repairVehicles = Math.floor(Math.random() * 3) + 1;
    const availableVehicles = totalVehicles - bookedVehicles - maintenanceVehicles - repairVehicles;

    return {
      totalVehicles,
      utilizationRate: (bookedVehicles / totalVehicles) * 100,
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
  }

  /**
   * Generate revenue trend data
   */
  generateRevenueData() {
    const days = [];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    for (let i = 0; i < 30; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      const baseRevenue = 15000;
      const revenue = baseRevenue + Math.floor(Math.random() * 10000) - 5000;
      const expenses = Math.floor(revenue * 0.6) + Math.floor(Math.random() * 5000);
      
      days.push({
        date: currentDate.toISOString().split('T')[0],
        revenue: Math.max(revenue, 0),
        expenses: Math.max(expenses, 0),
        profit: revenue - expenses
      });
    }

    return days;
  }

  /**
   * Generate expense breakdown data
   */
  generateExpenseBreakdown() {
    return [
      { name: 'Maintenance', value: 35000, color: '#667eea' },
      { name: 'Fuel', value: 25000, color: '#764ba2' },
      { name: 'Insurance', value: 15000, color: '#f093fb' },
      { name: 'Repairs', value: 20000, color: '#f5576c' },
      { name: 'Staff Salaries', value: 45000, color: '#4facfe' },
      { name: 'Utilities', value: 8000, color: '#00f2fe' },
      { name: 'Marketing', value: 12000, color: '#43e97b' },
      { name: 'Other', value: 10000, color: '#38f9d7' }
    ];
  }

  /**
   * Generate system alerts
   */
  generateAlerts() {
    const alertTypes = ['error', 'warning', 'info'];
    const alerts = [
      {
        type: 'error',
        title: 'Certificate Expired',
        message: 'Vehicle MH-12-AB-1234 pollution certificate has expired',
        action: '/vehicles/1',
        priority: 'high'
      },
      {
        type: 'warning',
        title: 'Low Fuel Alert',
        message: 'Vehicle MH-12-CD-5678 fuel level is critically low',
        action: '/vehicles/2',
        priority: 'medium'
      },
      {
        type: 'warning',
        title: 'Maintenance Due',
        message: 'Vehicle MH-12-EF-9012 is due for scheduled maintenance',
        action: '/vehicles/3',
        priority: 'medium'
      },
      {
        type: 'info',
        title: 'Branch Performance',
        message: 'Downtown branch exceeded monthly revenue target',
        action: '/branches/1',
        priority: 'low'
      },
      {
        type: 'warning',
        title: 'Insurance Expiring',
        message: 'Vehicle MH-12-GH-3456 insurance expires in 15 days',
        action: '/vehicles/4',
        priority: 'medium'
      }
    ];

    return alerts.slice(0, Math.floor(Math.random() * 4) + 2);
  }

  /**
   * Generate recent activity logs
   */
  generateRecentLogs() {
    const actions = [
      'vehicle_created', 'booking_created', 'payment_received', 
      'maintenance_scheduled', 'customer_registered', 'branch_updated',
      'expense_added', 'repair_completed', 'booking_cancelled'
    ];
    
    const users = [
      { name: 'John Doe', email: 'john@example.com' },
      { name: 'Jane Smith', email: 'jane@example.com' },
      { name: 'Mike Johnson', email: 'mike@example.com' },
      { name: 'Sarah Wilson', email: 'sarah@example.com' }
    ];

    const logs = [];
    for (let i = 0; i < 10; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const action = actions[Math.floor(Math.random() * actions.length)];
      const date = new Date();
      date.setHours(date.getHours() - Math.floor(Math.random() * 24));

      logs.push({
        id: i + 1,
        action,
        user_name: user.name,
        user_email: user.email,
        created_at: date.toISOString()
      });
    }

    return logs;
  }

  /**
   * Generate branches data
   */
  generateBranches() {
    return [
      { id: 1, name: 'Downtown', status: 'active', address: '123 Main St' },
      { id: 2, name: 'Airport', status: 'active', address: '456 Airport Rd' },
      { id: 3, name: 'Mall Plaza', status: 'active', address: '789 Mall Ave' },
      { id: 4, name: 'City Center', status: 'active', address: '321 Center Blvd' },
      { id: 5, name: 'Suburbs', status: 'inactive', address: '654 Suburb St' }
    ];
  }

  /**
   * Generate vehicles data
   */
  generateVehicles() {
    const statuses = ['active', 'maintenance', 'repair', 'active', 'active'];
    const models = ['Honda City', 'Maruti Swift', 'Hyundai i20', 'Toyota Innova', 'Mahindra XUV'];
    
    return Array.from({ length: 45 }, (_, i) => ({
      id: i + 1,
      registrationNumber: `MH-12-${String.fromCharCode(65 + Math.floor(i / 10))}${String.fromCharCode(65 + (i % 10))}-${1000 + i}`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      model: models[Math.floor(Math.random() * models.length)],
      pollutionDue: this.generateRandomDate(30, 365),
      insuranceDue: this.generateRandomDate(60, 400)
    }));
  }

  /**
   * Generate random date within range
   */
  generateRandomDate(minDays, maxDays) {
    const date = new Date();
    const randomDays = Math.floor(Math.random() * (maxDays - minDays)) + minDays;
    date.setDate(date.getDate() + randomDays);
    return date.toISOString().split('T')[0];
  }

  /**
   * Refresh dummy data with new random values
   */
  refreshDummyData() {
    if (this.isEnabled) {
      return this.generateAndStoreDummyData();
    }
    return null;
  }
}

// Export singleton instance
export default new DummyDataService();