const Footer = () => {
  return (
    <footer className="bg-white border-t mt-12">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h4 className="font-bold text-lg">Repairmate</h4>
          <p className="text-sm text-gray-600 mt-2">Reliable appliance repair booking with transparent pricing and service guarantees.</p>
        </div>

        <div>
          <h4 className="font-semibold">Trust</h4>
          <ul className="text-sm text-gray-600 mt-2 space-y-1">
            <li>• Certified technicians</li>
            <li>• Service & parts warranty</li>
            <li>• 24/7 customer support</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold">Customer Reviews</h4>
          <div className="mt-2 text-sm text-gray-700">
            “Quick and professional — fixed my AC the same day.” — Priya
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
