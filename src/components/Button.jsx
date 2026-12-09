import { Link } from 'react-router-dom';

// One button for the whole app. Renders a <Link> when `to` is given, so styling stays identical.
export default function Button({ variant = 'primary', size, block, loading, to, className = '', children, type = 'button', ...rest }) {
  const classes = ['btn', `btn-${variant}`, size === 'sm' && 'btn-sm', block && 'btn-block', loading && 'is-loading', className]
    .filter(Boolean)
    .join(' ');
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} disabled={rest.disabled || loading} aria-busy={loading || undefined} {...rest}>
      {children}
    </button>
  );
}
