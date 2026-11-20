/** Inline result of an action or a load: errors say what failed, successes say what changed. */
export default function Notice({ kind = 'info', children }) {
  if (!children) return null;
  return (
    <p className={`notice notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}
