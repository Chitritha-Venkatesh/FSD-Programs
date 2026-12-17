const StatCard = ({ title, value, subtitle, icon: Icon, iconBg = '#dbeafe', iconColor = '#2563eb' }) => {
  return (
    <div className="card stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {subtitle}
          </div>
        )}
      </div>
      {Icon && (
        <div
          className="stat-icon"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
