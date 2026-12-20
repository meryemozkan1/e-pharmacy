const Loader = ({ fullHeight = false }) => (
  <div
    className="loader-wrap"
    style={fullHeight ? { minHeight: '50vh' } : undefined}
    role="status"
    aria-label="Loading"
  >
    <span className="spinner" />
  </div>
);

export default Loader;
