import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-full flex items-center justify-center text-white text-xl">RM</div>
            <div>
              <div className="text-lg font-bold text-gray-800">Repairmate</div>
              <div className="text-xs text-gray-500">Appliance repair & booking</div>
            </div>
          </Link>
          <div className="hidden md:flex items-center space-x-5 ml-8">
            <Link to="/services" className="text-gray-600 hover:text-gray-900">Services</Link>
            <Link to="/" className="text-gray-600 hover:text-gray-900">Booking</Link>
            <Link to="/contact" className="text-gray-600 hover:text-gray-900">Contact</Link>
            <Link to="/faqs" className="text-gray-600 hover:text-gray-900">FAQs</Link>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <a href="https://wa.me/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-md">WhatsApp</a>
          <Link to="/feedback" className="text-sm text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded">Feedback</Link>
          <Link to="/admin/login" className="text-sm text-gray-700 bg-gray-100 px-3 py-1 rounded">Admin</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
