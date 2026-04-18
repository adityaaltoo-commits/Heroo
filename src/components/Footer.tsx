import { Link } from 'react-router-dom';
import { PAGE_PATHS } from '../lib/cms';

const Footer = () => {
  const legal = PAGE_PATHS.filter((p) => p.path.startsWith('/legal/')).slice(0, 6);
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#090e19] px-4 py-10 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-xl font-bold text-cyan-300">CloudOX Managed Portal</h3>
          <p className="text-sm text-white/70">All website pages are editable from /admin, including plans, products, reviews, announcements, marketplace, and legal content.</p>
        </div>
        <div>
          <h4 className="mb-2 font-semibold">Legal quick links</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {legal.map((item) => (
              <Link key={item.path} to={item.path} className="text-white/70 hover:text-cyan-300">{item.title}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
