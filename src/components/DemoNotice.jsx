// Honest banner for pages showing sample data (blood banks, requests...).
export default function DemoNotice({ children }) {
  return (
    <p className="demo-notice" role="note">
      <strong>Demo data.</strong> {children}
    </p>
  );
}
