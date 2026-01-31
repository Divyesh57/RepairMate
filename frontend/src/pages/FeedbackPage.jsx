import PublicLayout from '@/layouts/PublicLayout';
import FeedbackForm from '@/components/FeedbackForm';

const FeedbackPage = () => {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold">Customer Feedback</h2>
        <p className="text-gray-600">Your feedback helps us improve — thank you!</p>

        <FeedbackForm />

        <div className="bg-white p-6 rounded shadow">
          <h3 className="font-semibold">Recent Feedback</h3>
          <RecentFeedbackList />
        </div>
      </div>
    </PublicLayout>
  );
};

const RecentFeedbackList = () => {
  const items = JSON.parse(localStorage.getItem('repairmate_feedbacks') || '[]');
  if (!items.length) return <p className="text-sm text-gray-600 mt-3">No feedback yet.</p>;

  return (
    <ul className="mt-3 space-y-3">
      {items.slice(0,5).map(f => (
        <li key={f.id} className="border rounded p-3">
          <div className="flex justify-between items-center">
            <div className="font-semibold">{f.name}</div>
            <div className="text-sm text-gray-600">{new Date(f.createdAt).toLocaleDateString()}</div>
          </div>
          <div className="text-sm text-yellow-600">{f.rating} ★</div>
          <div className="text-sm text-gray-700 mt-2">{f.comments}</div>
        </li>
      ))}
    </ul>
  );
};

export default FeedbackPage;
