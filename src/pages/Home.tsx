import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CmsRecord, PAGE_PATHS, seedPages, subscribeCmsCollection, subscribeSetting } from '../lib/cms';

const Home = () => {
  const [announcement, setAnnouncement] = useState('');
  const [plans, setPlans] = useState<CmsRecord[]>([]);
  const [products, setProducts] = useState<CmsRecord[]>([]);
  const [reviews, setReviews] = useState<CmsRecord[]>([]);

  useEffect(() => {
    const a = subscribeSetting('announcement', setAnnouncement);
    const p = subscribeCmsCollection('plans', setPlans);
    const pr = subscribeCmsCollection('products', setProducts);
    const r = subscribeCmsCollection('reviews', setReviews);
    return () => {
      a(); p(); pr(); r();
    };
  }, []);

  const featuredPages = useMemo(() => PAGE_PATHS.filter((p) => p.path !== '/').slice(0, 9), []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 text-white">
      <section className="rounded-xl border border-cyan-400/30 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200">Announcement</p>
        <h1 className="mt-2 text-3xl font-bold">CloudOX Hosting Platform</h1>
        <p className="mt-3 text-white/80">{announcement || 'Set your live announcement from /admin (settings tab).'}</p>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-semibold">Services & Content Pages</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {featuredPages.map((item) => (
            <Link key={item.path} to={item.path} className="rounded-lg border border-white/10 bg-white/5 p-4 hover:border-cyan-300/60">
              <h3 className="font-semibold text-cyan-300">{item.title}</h3>
              <p className="mt-2 text-sm text-white/70">Path: {item.path}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-white/5 p-5">
          <h3 className="mb-3 text-lg font-semibold">Plans</h3>
          {(plans.length ? plans : seedPages.slice(0, 3)).slice(0, 4).map((x) => <p key={x.id} className="mb-2 text-sm text-white/80">• {x.title}</p>)}
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-5">
          <h3 className="mb-3 text-lg font-semibold">Marketplace Products</h3>
          {(products.length ? products : seedPages.slice(3, 6)).slice(0, 4).map((x) => <p key={x.id} className="mb-2 text-sm text-white/80">• {x.title}</p>)}
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-5">
          <h3 className="mb-3 text-lg font-semibold">Customer Reviews</h3>
          {(reviews.length ? reviews : seedPages.slice(6, 9)).slice(0, 4).map((x) => <p key={x.id} className="mb-2 text-sm text-white/80">• {x.title}</p>)}
        </div>
      </section>
    </div>
  );
};

export default Home;
