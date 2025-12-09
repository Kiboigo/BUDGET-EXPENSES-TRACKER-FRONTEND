import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Target,
  TrendingUp,
} from "lucide-react";
import "../App.css";

const Goals = () => {
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    addToGoal,
  } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: "",
    targetAmount: "",
    deadline: "",
    category: "savings",
    color: "#6366f1",
  });

  const [activeContributionGoalId, setActiveContributionGoalId] =
    useState<string | null>(null);
  const [contributionAmount, setContributionAmount] = useState("");

  /* -------------------------------
      Modal Open / Close
  -------------------------------- */
  const handleOpenModal = (goal: any = null) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        name: goal.name,
        targetAmount: goal.targetAmount,
        deadline: goal.deadline || "",
        category: goal.category || "savings",
        color: goal.color || "#6366f1",
      });
    } else {
      setEditingGoal(null);
      setFormData({
        name: "",
        targetAmount: "",
        deadline: "",
        category: "savings",
        color: "#6366f1",
      });
    }
    setShowModal(true);
  };

  /* -------------------------------
      Save Goal (Create / Update)
  -------------------------------- */
  const handleSaveGoal = async () => {
    const { name, targetAmount, deadline, category, color } = formData;
    if (!name || !targetAmount) return;

    const payload = {
      name,
      targetAmount: parseFloat(targetAmount),
      deadline: deadline || null,
      category,
      color,
    };

    if (editingGoal) {
      await updateGoal(editingGoal.id, payload);
    } else {
      await addGoal(payload);
    }

    setShowModal(false);
  };

  /* -------------------------------
      Delete Goal
  -------------------------------- */
  const handleDeleteGoal = async (id: string) => {
    if (window.confirm("Delete this goal?")) {
      await deleteGoal(id);
    }
  };

  /* -------------------------------
      Add Contribution
  -------------------------------- */
  const handleContribute = async (goalId: string) => {
    if (!contributionAmount || parseFloat(contributionAmount) <= 0) return;

    await addToGoal(goalId, parseFloat(contributionAmount));

    setActiveContributionGoalId(null);
    setContributionAmount("");
  };

  /* -------------------------------
      Goal Status (Completed, On Track, Behind)
  -------------------------------- */
  const getGoalStatus = (goal: any) => {
    const progress = (goal.currentAmount / goal.targetAmount) * 100;

    if (progress >= 100)
      return { label: "Completed", color: "#10b981" };

    if (goal.deadline) {
      const daysLeft =
        (new Date(goal.deadline).getTime() -
          new Date().getTime()) /
        (1000 * 60 * 60 * 24);

      if (daysLeft <= 0)
        return { label: "Past Deadline", color: "#ef4444" };

      const remainingPct = (daysLeft / 365) * 100;
      return progress >= 100 - remainingPct
        ? { label: "On Track", color: "#10b981" }
        : { label: "Behind", color: "#ef4444" };
    }

    return { label: "In Progress", color: "#f59e0b" };
  };

  /* -------------------------------
      Monthly Savings Needed
  -------------------------------- */
  const getMonthlySavingsNeeded = (goal: any) => {
    if (!goal.deadline) return "0.00";

    const remaining = Math.max(
      0,
      goal.targetAmount - goal.currentAmount
    );

    const monthsLeft =
      (new Date(goal.deadline).getTime() -
        new Date().getTime()) /
      (1000 * 60 * 60 * 24 * 30);

    if (monthsLeft <= 0) return "0.00";

    return (remaining / monthsLeft).toFixed(2);
  };

  return (
    <div className="page">
      {/* ---------- HEADER ---------- */}
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1>Financial Goals</h1>
          <p>Set and track your savings goals</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="primary-btn"
        >
          <Plus size={20} /> New Goal
        </button>
      </div>

      {/* ---------- GOALS GRID ---------- */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(350px, 1fr))",
          gap: "1.5rem",
          marginTop: "2rem",
        }}
      >
        {goals.length === 0 ? (
          <div
            className="card"
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "3rem",
            }}
          >
            <Target
              size={48}
              style={{
                color: "var(--text-secondary)",
                margin: "0 auto 1rem",
              }}
            />
            <h3>No goals yet</h3>
            <p style={{ color: "var(--text-secondary)" }}>
              Create your first financial goal to start saving.
            </p>

            <button
              onClick={() => handleOpenModal()}
              className="primary-btn"
            >
              Create Goal
            </button>
          </div>
        ) : (
          goals.map((goal: any) => {
            const progress = Math.min(
              (goal.currentAmount / goal.targetAmount) * 100,
              100
            );
            const status = getGoalStatus(goal);
            const monthlySavings =
              getMonthlySavingsNeeded(goal);

            return (
              <div
                key={goal.id}
                className="card"
                style={{
                  borderLeft: `4px solid ${goal.color}`,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* ---------- TITLE + ACTIONS ---------- */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "1rem",
                  }}
                >
                  <div>
                    <h3>{goal.name}</h3>
                    <span
                      style={{
                        padding: "0.25rem 0.75rem",
                        background: status.color,
                        color: "white",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                      }}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      onClick={() => handleOpenModal(goal)}
                      className="icon-btn"
                    >
                      <Edit2 size={16} />
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteGoal(goal.id)
                      }
                      className="icon-btn danger"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* ---------- PROGRESS BAR ---------- */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>
                      Progress
                    </span>

                    <strong>
                      ${goal.currentAmount} / $
                      {goal.targetAmount}
                    </strong>
                  </div>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${progress}%`,
                        background: goal.color,
                      }}
                    />
                  </div>
                </div>

                {/* ---------- DEADLINE & MONTHLY NEEDED ---------- */}
                {goal.deadline && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "1rem",
                      marginTop: "1rem",
                    }}
                  >
                    <div className="info-box">
                      <div className="info-label">
                        <Calendar size={14} /> Deadline
                      </div>
                      <strong>
                        {new Date(
                          goal.deadline
                        ).toLocaleDateString()}
                      </strong>
                    </div>

                    <div className="info-box">
                      <div className="info-label">
                        <TrendingUp size={14} /> Monthly Goal
                      </div>
                      <strong>${monthlySavings}</strong>
                    </div>
                  </div>
                )}

                {/* ---------- ADD TO GOAL ---------- */}
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginTop: "auto",
                  }}
                >
                  {activeContributionGoalId === goal.id ? (
                    <>
                      <input
                        type="number"
                        placeholder="Amount"
                        value={contributionAmount}
                        onChange={(e) =>
                          setContributionAmount(
                            e.target.value
                          )
                        }
                        className="input"
                      />

                      <button
                        className="primary-btn"
                        onClick={() =>
                          handleContribute(goal.id)
                        }
                      >
                        Add
                      </button>

                      <button
                        className="secondary-btn"
                        onClick={() => {
                          setActiveContributionGoalId(
                            null
                          );
                          setContributionAmount("");
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      className="primary-btn"
                      style={{ width: "100%" }}
                      onClick={() =>
                        setActiveContributionGoalId(
                          goal.id
                        )
                      }
                    >
                      + Add Savings
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ---------- MODAL ---------- */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div
            className="card modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: "1.5rem" }}>
              {editingGoal ? "Edit Goal" : "Create Goal"}
            </h2>

            {/* ----- NAME ----- */}
            <label className="label">Goal Name</label>
            <input
              type="text"
              className="input"
              placeholder="Emergency Fund"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
            />

            {/* ----- TARGET AMOUNT ----- */}
            <label className="label">Target Amount ($)</label>
            <input
              type="number"
              className="input"
              value={formData.targetAmount}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  targetAmount: e.target.value,
                })
              }
            />

            {/* ----- DEADLINE ----- */}
            <label className="label">
              Target Deadline (Optional)
            </label>
            <input
              type="date"
              className="input"
              value={formData.deadline}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  deadline: e.target.value,
                })
              }
            />

            {/* ----- CATEGORY ----- */}
            <label className="label">Category</label>
            <select
              className="input"
              value={formData.category}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  category: e.target.value,
                })
              }
            >
              <option value="savings">Savings</option>
              <option value="emergency">Emergency Fund</option>
              <option value="vacation">Vacation</option>
              <option value="education">Education</option>
              <option value="home">Home</option>
              <option value="vehicle">Vehicle</option>
              <option value="retirement">Retirement</option>
              <option value="other">Other</option>
            </select>

            {/* ----- COLORS ----- */}
            <label className="label">Color</label>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              {[
                "#6366f1",
                "#06b6d4",
                "#10b981",
                "#f59e0b",
                "#ef4444",
                "#8b5cf6",
              ].map((c) => (
                <button
                  key={c}
                  onClick={() =>
                    setFormData({ ...formData, color: c })
                  }
                  style={{
                    width: "40px",
                    height: "40px",
                    background: c,
                    border:
                      formData.color === c
                        ? "3px solid white"
                        : "none",
                    borderRadius: "8px",
                  }}
                />
              ))}
            </div>

            {/* ----- BUTTONS ----- */}
            <div
              style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}
            >
              <button
                className="primary-btn"
                style={{ flex: 1 }}
                onClick={handleSaveGoal}
              >
                {editingGoal ? "Update Goal" : "Create Goal"}
              </button>

              <button
                className="secondary-btn"
                style={{ flex: 1 }}
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
