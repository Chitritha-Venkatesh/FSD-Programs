const LoadingSpinner = ({ label = 'Loading...' }) => {
  return (
    <div className="spinner-wrap" role="status">
      <div className="spinner" />
      <span style={{ fontSize: '0.92rem', fontWeight: 500 }}>{label}</span>
    </div>
  );
};

export default LoadingSpinner;
