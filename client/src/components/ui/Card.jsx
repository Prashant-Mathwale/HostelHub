export default function Card({ children, className = '', hover = true, padding = 'p-6' }) {
  return (
    <div className={`${hover ? 'card' : 'card-flat'} ${padding} ${className}`}>{children}</div>
  );
}
