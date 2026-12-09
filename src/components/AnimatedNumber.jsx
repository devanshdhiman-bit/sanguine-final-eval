import { useCountUp } from '../hooks/useCountUp';

// Renders bare text (no wrapper element) so it inherits whatever number styling its parent has.
export default function AnimatedNumber({ value, duration }) {
  const shown = useCountUp(value, duration);
  return <>{shown.toLocaleString('en-IN')}</>;
}
