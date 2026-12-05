// ============================================================
// DataState.jsx - shows the LOADING, ERROR and EMPTY states for server data.
// If none of them applies, it shows the real content (children).
// ============================================================
export default function DataState({ isLoading, error, isEmpty, emptyText = 'Nothing here yet.', children }) {
  if (isLoading) {
    return (
      <div className="data-state" role="status">
        <div className="spinner"></div>Loading data…
      </div>
    );
  }
  if (error) {
    const isServerUnavailable = !error.status || error.status >= 500;
    return (
      <div className="data-state error" role="alert">
        <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
        Could not load data: {error.message}
        {isServerUnavailable && (
          <div style={{ fontWeight: 500, marginTop: 4 }}>Is the backend running? (npm run server)</div>
        )}
      </div>
    );
  }
  if (isEmpty) {
    return (
      <div className="data-state">
        <i className="fas fa-inbox" aria-hidden="true"></i>
        {emptyText}
      </div>
    );
  }
  return children;
}
