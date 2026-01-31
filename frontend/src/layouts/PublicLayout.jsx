import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-100">
      <header>
        <Navbar />
      </header>
      <main className="max-w-4xl mx-auto py-8 px-4">
        {children}
      </main>
      <div className="max-w-4xl mx-auto px-4">
        <Footer />
      </div>
    </div>
  );
};

export default PublicLayout;