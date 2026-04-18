import { Link } from 'react-router-dom';
import { PAGE_PATHS } from '../lib/cms';

const primaryLinks = PAGE_PATHS.filter((p) =>
  ['/', '/services/minecraft-hosting/', '/services/container-hosting/', '/services/dedicated-hosting/', '/marketplace/', '/contact/', '/kb/'].includes(p.path),
);

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0c1220]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 text-white">
        <Link to="/" className="text-xl font-bold text-cyan-300">Shulker Clone CMS</Link>
        <div className="hidden flex-wrap items-center gap-4 md:flex">
          {primaryLinks.map((link) => (
            <Link key={link.path} to={link.path} className="text-sm text-white/80 hover:text-cyan-300">
              {link.title}
            </Link>
          ))}
          <Link to="/admin" className="rounded bg-cyan-400 px-3 py-1 text-sm font-semibold text-black">Admin</Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
