import { useToast } from '../context/ToastContext';

export default function FlashMessages() {
  const { messages, dismissFlash } = useToast();

  if (messages.length === 0) return null;

  return (
    <div className="mb-3">
      {messages.map((item) => (
        <div
          key={item.id}
          className={`alert alert-${item.type} alert-dismissible fade show shadow-sm`}
          role="alert"
        >
          {item.message}
          <button
            type="button"
            className="btn-close"
            onClick={() => dismissFlash(item.id)}
            aria-label="Close"
          />
        </div>
      ))}
    </div>
  );
}
