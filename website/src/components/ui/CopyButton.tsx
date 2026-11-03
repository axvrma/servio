import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { copyText } from '../../lib/clipboard';
export function CopyButton({
  text,
  label = 'Copy',
  compact = false,
}: {
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const [feedback, setFeedback] = useState('');
  return (
    <button
      className={`copy-button ${compact ? 'compact' : ''}`}
      aria-label={feedback || label}
      onClick={async () => setFeedback((await copyText(text)) ? 'Copied' : 'Copy unavailable')}
    >
      {feedback === 'Copied' ? <Check size={14} /> : <Copy size={14} />}
      {!compact && <span>{feedback || label}</span>}
      <span className="sr-only" role="status">
        {feedback}
      </span>
    </button>
  );
}
