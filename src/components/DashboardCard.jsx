import "../styles/DashboardCard.css";

function DashboardCard({
  title,
  value,
  subtitle,
  color,
  icon
}) {
  return (
    <div className="dashboard-card">

      <div className="card-header">
        <span className="card-icon">{icon}</span>

        <span className="card-title">
          {title}
        </span>
      </div>

      <h1
        className="card-value"
        style={{ color }}
      >
        {value}
      </h1>

      <p className="card-subtitle">
        {subtitle}
      </p>

    </div>
  );
}

export default DashboardCard;