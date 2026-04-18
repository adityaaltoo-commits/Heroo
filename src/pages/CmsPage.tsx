import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CmsRecord, PAGE_PATHS, pathToId, seedPages, subscribeCmsCollection } from '../lib/cms';

const CmsPage = () => {
  const location = useLocation();
  const [pages, setPages] = useState<CmsRecord[]>([]);

  useEffect(() => {
    const unsub = subscribeCmsCollection('pages', setPages);
    return () => unsub();
  }, []);

  const normalizedPath = useMemo(() => {
    if (location.pathname === '/') return '/';
    return location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`;
  }, [location.pathname]);

  const recordId = pathToId(normalizedPath);
  const fallback = seedPages.find((p) => p.id === recordId);
  const page = pages.find((p) => p.id === recordId) || fallback;

  if (!PAGE_PATHS.find((p) => p.path === normalizedPath)) {
    return <div className="mx-auto max-w-4xl px-4 py-16 text-white">Page not found.</div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 text-white">
      <h1 className="mb-6 text-4xl font-bold text-cyan-300">{page?.title}</h1>
      <article className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/5 p-6 leading-7 text-white/90">
        {page?.content || 'No content yet. Add this page content from /admin.'}
      </article>
    </div>
  );
};

export default CmsPage;
