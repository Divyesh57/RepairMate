import PublicLayout from '@/layouts/PublicLayout';

const ContactPage = () => {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold">Contact Us</h2>
        <p className="text-gray-600">For quick support, use WhatsApp or email us. We provide real-time updates and follow-ups.</p>

        <div className="bg-white p-6 rounded shadow">
          <h3 className="font-semibold">Quick Support</h3>
          <p className="mt-2">WhatsApp: <a className="text-green-600" href="https://wa.me/">Start Chat</a></p>
          <p className="mt-2">Email: support@repairmate.example</p>
          <p className="mt-4">Phone: +91 90000 00000</p>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h3 className="font-semibold">Feedback</h3>
          <p className="mt-2 text-sm text-gray-600">After service, please rate and leave comments so we can improve.</p>
          <div className="mt-4">
            <a href="/feedback" className="btn-primary px-4 py-2 rounded">Leave Feedback</a>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default ContactPage;
