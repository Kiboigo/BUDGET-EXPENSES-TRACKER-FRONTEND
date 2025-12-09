import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Target, DollarSign } from 'lucide-react';
import { format, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, subDays } from 'date-fns';

const SpendingInsights = () => {
  const { transactions, categories, budgets } = useApp();

  const insights = useMemo(() => {
    const now = new Date();
    const thisMonth = {
      start: startOfMonth(now),
      end: endOfMonth(now)
    };
    const lastMonth = {
      start: startOfMonth(subMonths(now, 1)),
      end: endOfMonth(subMonths(now, 1))
    };

    // Filter transactions by period
    const thisMonthTransactions = transactions.filter((t: any) => {
      const tDate = new Date(t.date);
      return tDate >= thisMonth.start && tDate <= thisMonth.end && t.type === 'expense';
    });

    const lastMonthTransactions = transactions.filter((t: any) => {
      const tDate = new Date(t.date);
      return tDate >= lastMonth.start && tDate <= lastMonth.end && t.type === 'expense';
    });

    // Calculate totals
    const thisMonthTotal = thisMonthTransactions.reduce((sum: number, t: any) => sum + t.amount, 0);
    const lastMonthTotal = lastMonthTransactions.reduce((sum: number, t: any) => sum + t.amount, 0);

    // Category analysis
    const categorySpending: { [key: string]: number } = {};
    thisMonthTransactions.forEach((t: any) => {
      const categoryName = categories.find((c: any) => c.id === t.category)?.name || t.category;
      categorySpending[categoryName] = (categorySpending[categoryName] || 0) + t.amount;
    });

    // Find top spending categories
    const topCategories = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    // Daily spending pattern (last 30 days)
    const last30Days = eachDayOfInterval({ start: subDays(now, 29), end: now });
    const dailySpending = last30Days.map(day => {
      const dayTransactions = transactions.filter((t: any) => {
        const tDate = new Date(t.date);
        return tDate.toDateString() === day.toDateString() && t.type === 'expense';
      });
      return {
        date: day,
        amount: dayTransactions.reduce((sum: number, t: any) => sum + t.amount, 0)
      };
    });

    const avgDailySpending = dailySpending.reduce((sum, day) => sum + day.amount, 0) / dailySpending.length;

    // Generate insights
    const insights = [];

    // Monthly comparison
    if (lastMonthTotal > 0) {
      const change = ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;
      if (Math.abs(change) > 10) {
        insights.push({
          type: change > 0 ? 'warning' : 'success',
          icon: change > 0 ? TrendingUp : TrendingDown,
          title: `Spending ${change > 0 ? 'increased' : 'decreased'} by ${Math.abs(change).toFixed(1)}%`,
          description: `Compared to last month (${format(lastMonth.start, 'MMM yyyy')})`,
          suggestion: change > 0
            ? 'Consider reviewing your recent expenses to identify areas for cost savings.'
            : 'Great job maintaining lower spending! Keep up the good work.'
        });
      }
    }

    // High spending days
    const highSpendingDays = dailySpending.filter(day => day.amount > avgDailySpending * 1.5);
    if (highSpendingDays.length > 0) {
      insights.push({
        type: 'info',
        icon: AlertTriangle,
        title: `${highSpendingDays.length} high-spending days detected`,
        description: `Days where you spent more than 50% above your daily average`,
        suggestion: 'Review these days to understand spending triggers and plan accordingly.'
      });
    }

    // Budget alerts
    const budgetAlerts = budgets
      .filter((b: any) => b.isActive)
      .map((budget: any) => {
        const spent = thisMonthTransactions
          .filter((t: any) => t.category === budget.category)
          .reduce((sum: number, t: any) => sum + t.amount, 0);

        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
        return { ...budget, spent, percentage };
      })
      .filter(budget => budget.percentage > 80);

    if (budgetAlerts.length > 0) {
      insights.push({
        type: 'warning',
        icon: Target,
        title: `${budgetAlerts.length} budget${budgetAlerts.length > 1 ? 's' : ''} nearing limit`,
        description: `Categories at risk of exceeding monthly budget`,
        suggestion: 'Consider reducing spending in these categories or adjusting your budget.'
      });
    }

    // Top spending category insight
    if (topCategories.length > 0) {
      const [topCategory, amount] = topCategories[0];
      const percentage = (amount / thisMonthTotal) * 100;
      if (percentage > 30) {
        insights.push({
          type: 'info',
          icon: DollarSign,
          title: `${topCategory} dominates your spending`,
          description: `Represents ${percentage.toFixed(1)}% of your monthly expenses`,
          suggestion: `Consider if this spending aligns with your financial goals.`
        });
      }
    }

    // Savings opportunity
    if (thisMonthTotal > 0 && insights.length < 3) {
      const potentialSavings = Math.min(thisMonthTotal * 0.1, 100); // Suggest 10% reduction or $100 max
      insights.push({
        type: 'success',
        icon: Lightbulb,
        title: `Potential monthly savings: $${potentialSavings.toFixed(0)}`,
        description: 'Based on your current spending patterns',
        suggestion: 'Small changes in daily habits can lead to significant savings over time.'
      });
    }

    return insights.slice(0, 3); // Return top 3 insights
  }, [transactions, categories, budgets]);

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'warning': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'success': return 'text-green-600 bg-green-50 border-green-200';
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (insights.length === 0) {
    return (
      <div className="card">
        <h3 className="card-title">💡 Spending Insights</h3>
        <div className="text-center py-4">
          <Lightbulb className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">
            Add more transactions to see personalized spending insights and recommendations.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h3 className="card-title">💡 AI Spending Insights</h3>
      <div className="space-y-3">
        {insights.map((insight, index) => {
          const IconComponent = insight.icon;
          return (
            <div
              key={index}
              className={`p-3 rounded-lg border ${getInsightColor(insight.type)}`}
            >
              <div className="flex items-start gap-2">
                <IconComponent size={16} className="mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium mb-1">{insight.title}</h4>
                  <p className="text-xs opacity-80 mb-2">{insight.description}</p>
                  <p className="text-xs font-medium">{insight.suggestion}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SpendingInsights;