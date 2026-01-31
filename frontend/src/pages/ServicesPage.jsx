import PublicLayout from '@/layouts/PublicLayout';

const ServicesPage = () => {
  const services = [
    { name: 'Washing Machine', estimate: '₹500 - ₹2,500' },
    { name: 'Refrigerator', estimate: '₹800 - ₹4,000' },
    { name: 'Air Conditioner', estimate: '₹1,000 - ₹6,000' },
    { name: 'Microwave', estimate: '₹400 - ₹2,000' },
    { name: 'Dishwasher', estimate: '₹600 - ₹3,000' },
  ];

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold">Services & Pricing Estimates</h2>
        <p className="text-gray-600">We service common home appliances. Below are starting price estimates.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map(s => (
            <div key={s.name} className="p-4 bg-white rounded shadow hover:shadow-lg transition">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">{s.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div>
                  <div className="font-semibold">{s.name}</div>
                </div>
                <div className="text-sm text-gray-700">{s.estimate}</div>
              </div>
              <p className="text-sm text-gray-500 mt-2">Exact pricing depends on issue complexity and parts required. Final quote provided after inspection.</p>
              <div className="mt-4 flex justify-end">
                <button className="btn-primary px-4 py-2">Book for {s.name}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};

export default ServicesPage;
