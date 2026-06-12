import { Inbox } from 'lucide-react';

export default function EmptyState({ title, message }) {
  return (
    <div className="empty-state">
      <Inbox size={34} />
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}
