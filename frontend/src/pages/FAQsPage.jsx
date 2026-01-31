import PublicLayout from '@/layouts/PublicLayout';

const FAQsPage = () => {
  const faqs = [
    { q: 'Which appliances do you service?', a: 'We service washing machines, refrigerators, ACs, microwaves, dishwashers and more.' },
    { q: 'Do you provide warranty?', a: 'Yes — parts and service warranty depends on the service type. Details shown on booking confirmation.' },
    { q: 'How are prices estimated?', a: 'Estimates are based on common faults. Final price depends on inspection and parts needed.' },
  ];

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="bg-white p-4 rounded shadow">
              <div className="font-semibold">{f.q}</div>
              <div className="text-sm text-gray-600 mt-2">{f.a}</div>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};

export default FAQsPage;
