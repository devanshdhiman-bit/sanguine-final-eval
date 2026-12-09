import AnimatedNumber from './AnimatedNumber';

export default function StatCard({ value, label, className = '' }) {
  return (
    <div className={`card stat-card ${className}`}>
      <div className="num"><AnimatedNumber value={value} /></div>
      <p className="mb-0">{label}</p>
    </div>
  );
}
