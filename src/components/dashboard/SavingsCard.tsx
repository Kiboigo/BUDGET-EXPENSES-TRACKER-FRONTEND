import React from "react";
import { PiggyBank, TrendingUp, CalendarDays } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Goal } from "../../types/types";

const SavingsCard = () => {
  const { goals, financialSummary, goalAllocations } = useApp();

  // Compute total contributions from transactions allocated to goals
  const allocatedAmount = goalAllocations?.reduce(
    (sum: number, a: any) => sum + a.amount,
    0
  );

  const totalGoalAmount = goals.reduce(
    (sum: number, goal: Goal) => sum + goal.targetAmount,
    0
  );

  const totalSavedAmount = goals.reduce(
    (sum: number, goal: Goal) => sum + goal.currentAmount,
    0
  );

  // Cashflow: Income - Expenses
  const savingsRate =
    financialSummary.totalIncome > 0
      ? (
          ((financialSummary.totalIncome -
            financialSummary.totalExpenses) /
            financialSummary.totalIncome) *
          100
        ).toFixed(1)
      : "0.0";

  // Goal progress average
  const overallProgress =
    totalGoalAmount > 0
      ? Math.min((totalSavedAmount / totalGoalAmount) * 100, 100)
      : 0;

  return (
    <div className="card savings-card">
      <div className="card-header">
        <h3 className="card-title flex items-center gap-2">
          <PiggyBank size={20} />
          Savings Overview
        </h3>
      </div>

      <div className="savings-content">
        {/* Summary Stats */}
        <div className="savings-stats">
          <div className="stat-item">
            <span className="stat-label">Total Saved</span>
            <span className="stat-value">
              ${totalSavedAmount.toLocaleString()}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Goal Target</span>
            <span className="stat-value">
              ${totalGoalAmount.toLocaleString()}
            </span>
          </div>

          <div className="stat-item">
            <span className="stat-label">Savings Rate</span>
            <span
              className={`stat-value ${
                Number(savingsRate) >= 0 ? "positive" : "negative"
              } flex items-center gap-1`}
            >
              <TrendingUp size={16} />
              {savingsRate}%
            </span>
          </div>
        </div>

        {/* Allocated Amount Summary */}
        <div className="stat-item mt-3">
          <span className="stat-label">Allocated To Goals</span>
          <span className="stat-value">
            ${allocatedAmount?.toLocaleString() || 0}
          </span>
        </div>

        {/* Goals Progress */}
        {goals.length > 0 ? (
          <div className="goals-progress mt-4">
            <div className="progress-header flex justify-between text-sm">
              <span>Goals Progress</span>
              <span>
                {totalSavedAmount} / {totalGoalAmount}
              </span>
            </div>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${overallProgress}%`,
                }}
              />
            </div>

            {/* Individual goals */}
            <div className="individual-goals mt-4">
              {goals.map((goal: Goal) => {
                const pct = Math.min(
                  (goal.currentAmount / goal.targetAmount) * 100,
                  100
                );

                return (
                  <div key={goal.id} className="goal-item mb-3">
                    <div className="flex justify-between">
                      <span className="goal-name">{goal.name}</span>
                      <span className="goal-amount">
                        ${goal.currentAmount} / ${goal.targetAmount}
                      </span>
                    </div>

                    <div className="goal-progress-bar">
                      <div
                        className="goal-progress-fill"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>

                    {/* Deadline */}
                    {goal.deadline && (
                      <div className="goal-deadline flex items-center gap-2">
                        <CalendarDays size={14} />
                        <span>
                          Target Date:{" "}
                          {new Date(goal.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <PiggyBank size={32} />
            <p>No savings goals yet</p>
            <span>Create your first goal to start tracking!</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingsCard;
