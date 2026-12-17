import { Check } from 'lucide-react';

export default function Toast({ message }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && (
        <div className="toast">
          <span className="toast-icon" aria-hidden="true">
            <Check size={13} />
          </span>
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
