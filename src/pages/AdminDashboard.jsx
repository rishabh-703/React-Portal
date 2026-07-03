import { useState, useEffect } from "react";
import { Check, X, ChevronRight, Folder } from "lucide-react";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardCard from "../components/DashboardCard";
import Toast from "../components/Toast";
import "./AdminDashboard.css";
import mockResponse from "./response.json";
import { transformSuggestions } from "./transformSuggestions";

const STORAGE_KEY = "reviewhub_suggestions";

function loadStoredSuggestions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Simulates the Generate Flow: calling the Analytics Service (GET
// /api/analytics/report, port 4000) then the AI Service (POST
// /analyze, port 5000) per the architecture diagram. Currently uses
// response.json as mock data with a simulated delay — swap the body
// of this function for real fetch() calls once those services are
// reachable, and run the result through transformSuggestions() the
// same way.
function generateSuggestions() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(transformSuggestions(mockResponse.suggestions));
      } catch (err) {
        reject(err);
      }
    }, 1200);
  });
}

function ConfidenceBar({ value }) {
  const colorClass =
    value >= 85 ? "bar-high" : value >= 60 ? "bar-medium" : "bar-low";
  return (
    <div className="confidence-wrap">
      <div className="confidence-track">
        <div
          className={`confidence-fill ${colorClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="confidence-text">{value}%</span>
    </div>
  );
}

function SuggestionCard({ suggestion, onApprove, onReject }) {
  const [showWhy, setShowWhy] = useState(false);
  const isDecided = suggestion.status !== "pending";

  return (
    <div className="suggestion-card">
      <div className="suggestion-header">
        <h3 className="suggestion-title">{suggestion.title}</h3>
        <div className="badge-row">
          <span className={`badge badge-priority-${suggestion.priority}`}>
            {suggestion.priority}
          </span>
          <span className="badge badge-tag">{suggestion.tag}</span>
          <span className={`badge badge-status-${suggestion.status}`}>
            {suggestion.status}
          </span>
        </div>
      </div>

      <p className="suggestion-reason">{suggestion.reason}</p>

      <div className="suggestion-meta">
        <span className="meta-item">
          <Folder size={14} className="folder-icon" />
          {suggestion.file}
        </span>
        <span className="meta-divider">·</span>
        <span className="meta-item">
          Confidence: <ConfidenceBar value={suggestion.confidence} />
        </span>
      </div>

      <div className="expand-section">
        <button className="expand-toggle" onClick={() => setShowWhy((s) => !s)}>
          <ChevronRight size={14} className={`chevron ${showWhy ? "chevron-open" : ""}`} />
          Why this helps
        </button>
        {showWhy && <p className="expand-content">{suggestion.why}</p>}
      </div>

      {!isDecided && (
        <div className="action-row">
          <button className="btn btn-approve" onClick={() => onApprove(suggestion.id)}>
            <Check size={15} /> Approve
          </button>
          <button className="btn btn-reject" onClick={() => onReject(suggestion.id)}>
            <X size={15} /> Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  // On first load, use whatever was last persisted to localStorage;
  // if nothing's been saved yet, fall back to the mock response so
  // the dashboard isn't empty on a first visit.
  const [suggestions, setSuggestions] = useState(
    () => loadStoredSuggestions() ?? transformSuggestions(mockResponse.suggestions)
  );
  const [filter, setFilter] = useState("all");
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState(null); // { message, type }

  // Persist every change so suggestions survive a page refresh.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(suggestions));
  }, [suggestions]);

  // Auto-dismiss the toast.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const fresh = await generateSuggestions();
      setSuggestions(fresh);
      setToast({ message: `Generated ${fresh.length} new suggestions`, type: "success" });
    } catch (err) {
      setToast({ message: "Failed to generate suggestions", type: "error" });
    } finally {
      setGenerating(false);
    }
  };

  const counts = {
    all: suggestions.length,
    pending: suggestions.filter((s) => s.status === "pending").length,
    approved: suggestions.filter((s) => s.status === "approved").length,
    rejected: suggestions.filter((s) => s.status === "rejected").length,
  };

  const filtered =
    filter === "all" ? suggestions : suggestions.filter((s) => s.status === filter);

  const setStatus = (id, status) =>
    setSuggestions((list) => list.map((s) => (s.id === id ? { ...s, status } : s)));

  const tabs = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
  ];

  const statCards = [
    { id: "total", title: "Total Suggestions", value: counts.all, subtitle: `${counts.pending} pending review`, color: "#5B5CEB"},
    { id: "pending", title: "Pending", value: counts.pending, subtitle: "Needs Review", color: "#F59E0B"},
    { id: "approved", title: "Approved", value: counts.approved, subtitle: "Ready to Deploy", color: "#22C55E"},
    { id: "rejected", title: "Rejected", value: counts.rejected, subtitle: "Needs Rework", color: "#EF4444"},
  ];

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">PM Dashboard</h1>
          <p className="dashboard-subtitle">Review and manage AI-generated suggestions</p>
        </div>
        <button className="generate-btn" onClick={handleGenerate} disabled={generating}>
          {generating ? (
            <>
              <span className="spinner" /> Generating...
            </>
          ) : (
            <>🤖 Generate Suggestions</>
          )}
        </button>
      </div>

      <div className="stats-grid">
        {statCards.map((card) => (
          <DashboardCard
            key={card.id}
            title={card.title}
            value={card.value}
            subtitle={card.subtitle}
            color={card.color}
            icon={card.icon}
          />
        ))}
      </div>

      <div className="tabs-row">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`tab-btn ${filter === t.key ? "tab-btn-active" : ""}`}
          >
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>

      <div className="cards-list">
        {filtered.length === 0 ? (
          <div className="empty-state">No suggestions in this view.</div>
        ) : (
          filtered.map((s) => (
            <SuggestionCard
              key={s.id}
              suggestion={s}
              onApprove={(id) => setStatus(id, "approved")}
              onReject={(id) => setStatus(id, "rejected")}
            />
          ))
        )}
      </div>

      <Toast message={toast?.message} type={toast?.type} />
    </DashboardLayout>
  );
}
