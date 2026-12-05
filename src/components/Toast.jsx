import { CheckIcon } from './Icons.jsx';

export default function Toast({ message }) {
  return (
    <div className="toast-wrap" aria-live="polite">
      {message && (
        <div className="toast" key={message.id}>
          <CheckIcon width={16} height={16} />
          {message.text}
        </div>
      )}
    </div>
  );
}
