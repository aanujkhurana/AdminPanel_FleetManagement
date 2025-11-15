import { financesAPI, paymentsAPI } from './api';

class FinancialReportService {
  /**
   * Generate comprehensive financial report
   * @param {Object} options - Report options
   * @param {string} options.startDate - Start date (YYYY-MM-DD)
   * @param {string} options.endDate - End date (YYYY-MM-DD)
   * @param {string} options.reportType - Type of report ('consolidated', 'branch-wise', 'detailed')
   * @returns {Promise<Object>} Financial report data
   */
  async generateReport(options = {}) {
    const {
      startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      endDate = new Date().toISOString().split('T')[0],
      reportType = 'consolidated'
    } = options;

    try {
      // Fetch all financial data in parallel
      const [
        incomeResponse,
        expenseResponse,
        paymentAnalytics
      ] = await Promise.all([
        financesAPI.getExpenses({
          type: 'income',
          startsAt: startDate,
          endsAt: endDate
        }),
        financesAPI.getExpenses({
          type: 'expense',
          startsAt: startDate,
          endsAt: endDate
        }),
        paymentsAPI.getAnalytics({
          startDate,
          endDate
        })
      ]);

      // Calculate summary metrics
      const summary = this.calculateSummaryMetrics(incomeResponse.data, expenseResponse.data);
      
      // Generate report based on type
      let reportData = {
        summary,
        income: Array.isArray(incomeResponse.data?.income) ? incomeResponse.data.income : [],
        expenses: Array.isArray(expenseResponse.data?.expenses) ? expenseResponse.data.expenses : [],
        paymentAnalytics: paymentAnalytics.data || {},
        metrics: {
          ...(incomeResponse.data?.metrics || {}),
          ...(expenseResponse.data?.metrics || {})
        },
        dateRange: { startDate, endDate },
        reportType
      };

      // Add specific report type data
      switch (reportType) {
        case 'branch-wise':
          reportData = await this.addBranchWiseData(reportData);
          break;
        case 'detailed':
          reportData = await this.addDetailedData(reportData);
          break;
        default:
          // Consolidated report (default)
          break;
      }

      return reportData;
    } catch (error) {
      console.error('Error generating financial report:', error);
      throw new Error('Failed to generate financial report');
    }
  }

  /**
   * Calculate summary financial metrics
   * @param {Object} incomeData - Income data from API
   * @param {Object} expenseData - Expense data from API
   * @returns {Object} Summary metrics
   */
  calculateSummaryMetrics(incomeData, expenseData) {
    const totalRevenue = incomeData?.metrics?.totalRevenue || 0;
    const totalExpenses = expenseData?.metrics?.thisMonthExpense || 0;
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const expenseRatio = totalRevenue > 0 ? (totalExpenses / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      profitMargin,
      expenseRatio,
      revenueGrowth: incomeData?.metrics?.revenueGrowth || 0,
      profitToday: incomeData?.metrics?.profitToday || 0
    };
  }

  /**
   * Add branch-wise financial data
   * @param {Object} reportData - Base report data
   * @returns {Object} Report data with branch-wise breakdown
   */
  async addBranchWiseData(reportData) {
    // This would require additional API endpoints for branch-wise data
    // For now, we'll simulate the structure
    reportData.branchBreakdown = {
      message: 'Branch-wise reporting requires additional backend implementation',
      placeholder: true
    };
    return reportData;
  }

  /**
   * Add detailed financial data
   * @param {Object} reportData - Base report data
   * @returns {Object} Report data with detailed breakdown
   */
  async addDetailedData(reportData) {
    // Add more detailed analysis
    reportData.detailedAnalysis = {
      topExpenseCategories: this.analyzeExpenseCategories(reportData.expenses),
      paymentTrends: this.analyzePaymentTrends(reportData.paymentAnalytics),
      profitabilityAnalysis: this.analyzeProfitability(reportData.summary)
    };
    return reportData;
  }

  /**
   * Analyze expense categories
   * @param {Array} expenses - Array of expense records
   * @returns {Array} Top expense categories
   */
  analyzeExpenseCategories(expenses) {
    if (!Array.isArray(expenses)) return [];
    
    const categoryTotals = {};
    
    expenses.forEach(expense => {
      const category = expense?.category?.name || 'Uncategorized';
      const amount = typeof expense?.amount === 'number' ? expense.amount : 0;
      categoryTotals[category] = (categoryTotals[category] || 0) + amount;
    });

    return Object.entries(categoryTotals)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }

  /**
   * Analyze payment trends
   * @param {Object} paymentAnalytics - Payment analytics data
   * @returns {Object} Payment trend analysis
   */
  analyzePaymentTrends(paymentAnalytics) {
    if (!paymentAnalytics) return null;

    const trends = {
      preferredPaymentMethod: null,
      averageTransactionValue: paymentAnalytics.avgPaymentAmount || 0,
      totalTransactions: paymentAnalytics.paymentCount || 0
    };

    // Find preferred payment method
    if (paymentAnalytics.paymentsByType && paymentAnalytics.paymentsByType.length > 0) {
      trends.preferredPaymentMethod = paymentAnalytics.paymentsByType
        .reduce((prev, current) => (prev.totalAmount > current.totalAmount) ? prev : current);
    }

    return trends;
  }

  /**
   * Analyze profitability
   * @param {Object} summary - Summary metrics
   * @returns {Object} Profitability analysis
   */
  analyzeProfitability(summary) {
    const analysis = {
      status: summary.netProfit >= 0 ? 'profitable' : 'loss',
      healthScore: this.calculateHealthScore(summary),
      recommendations: this.generateRecommendations(summary)
    };

    return analysis;
  }

  /**
   * Calculate financial health score (0-100)
   * @param {Object} summary - Summary metrics
   * @returns {number} Health score
   */
  calculateHealthScore(summary) {
    let score = 50; // Base score

    // Profit margin impact (40 points max)
    if (summary.profitMargin > 20) score += 40;
    else if (summary.profitMargin > 10) score += 30;
    else if (summary.profitMargin > 0) score += 20;
    else score -= 20;

    // Revenue growth impact (30 points max)
    if (summary.revenueGrowth > 20) score += 30;
    else if (summary.revenueGrowth > 10) score += 20;
    else if (summary.revenueGrowth > 0) score += 10;
    else score -= 10;

    // Expense ratio impact (20 points max)
    if (summary.expenseRatio < 50) score += 20;
    else if (summary.expenseRatio < 70) score += 10;
    else if (summary.expenseRatio < 90) score += 5;
    else score -= 10;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Generate financial recommendations
   * @param {Object} summary - Summary metrics
   * @returns {Array} Array of recommendations
   */
  generateRecommendations(summary) {
    const recommendations = [];

    if (summary.netProfit < 0) {
      recommendations.push({
        type: 'critical',
        message: 'Business is operating at a loss. Review expenses and pricing strategy.',
        action: 'Immediate cost reduction and revenue optimization required'
      });
    }

    if (summary.profitMargin < 10) {
      recommendations.push({
        type: 'warning',
        message: 'Low profit margin detected. Consider optimizing operational efficiency.',
        action: 'Review pricing strategy and reduce operational costs'
      });
    }

    if (summary.expenseRatio > 80) {
      recommendations.push({
        type: 'warning',
        message: 'High expense ratio. Expenses are consuming most of the revenue.',
        action: 'Analyze and reduce unnecessary expenses'
      });
    }

    if (summary.revenueGrowth < 0) {
      recommendations.push({
        type: 'warning',
        message: 'Revenue is declining. Focus on customer acquisition and retention.',
        action: 'Implement marketing strategies and improve service quality'
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        type: 'success',
        message: 'Financial performance is healthy. Continue current strategies.',
        action: 'Monitor trends and look for growth opportunities'
      });
    }

    return recommendations;
  }

  /**
   * Download financial report as Excel
   * @param {Object} options - Download options
   * @returns {Promise<void>}
   */
  async downloadReport(options = {}) {
    try {
      const response = await financesAPI.downloadReport(options);
      
      // Create blob and download
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Financial_Report_${options.startsAt || 'latest'}_to_${options.endsAt || 'latest'}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (error) {
      console.error('Error downloading report:', error);
      throw new Error('Failed to download financial report');
    }
  }

  /**
   * Format currency for display
   * @param {number} amount - Amount to format
   * @returns {string} Formatted currency string
   */
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  }

  /**
   * Format percentage for display
   * @param {number} value - Percentage value
   * @returns {string} Formatted percentage string
   */
  formatPercentage(value) {
    const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    return `${numValue.toFixed(2)}%`;
  }
}

export default new FinancialReportService();