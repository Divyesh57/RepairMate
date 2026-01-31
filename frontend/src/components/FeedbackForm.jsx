import { useState } from 'react';

const STORAGE_KEY = 'repairmate_feedbacks';

const FeedbackForm = ({ onSaved }) => {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');

  const saveFeedback = () => {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const entry = { id: Date.now(), name: name || 'Anonymous', rating, comments, createdAt: new Date().toISOString() };
    existing.unshift(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    setName(''); setRating(5); setComments('');
    if (onSaved) onSaved(entry);
  };

  return (
    <div className="bg-white p-6 rounded shadow">
      <h3 className="text-lg font-semibold mb-3">Rate your experience</h3>
      <div className="mb-3">
        <label className="text-sm">Name (optional)</label>
        <input value={name} onChange={e => setName(e.target.value)} className="w-full border px-3 py-2 rounded mt-1" />
      </div>
      <div className="mb-3">
        <label className="text-sm">Rating</label>
        <select value={rating} onChange={e => setRating(Number(e.target.value))} className="w-full border px-3 py-2 rounded mt-1">
          {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} stars</option>)}
        </select>
      </div>
      <div className="mb-3">
        <label className="text-sm">Comments</label>
        <textarea value={comments} onChange={e => setComments(e.target.value)} className="w-full border px-3 py-2 rounded mt-1" rows={4} />
      </div>
      <div className="flex justify-end">
        <button onClick={saveFeedback} className="btn-primary px-4 py-2 rounded">Submit Feedback</button>
      </div>
    </div>
  );
};

export default FeedbackForm;
