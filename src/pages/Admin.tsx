import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ADMIN_CREDENTIALS,
  AdminProfile,
  CmsRecord,
  PAGE_PATHS,
  createCms,
  deleteCms,
  pathToId,
  seedPages,
  subscribeAdminProfile,
  subscribeCmsCollection,
  updateAdminProfile,
  updateSetting,
  upsertCms,
  subscribeSetting,
} from '../lib/cms';

type Tab = 'pages' | 'reviews' | 'plans' | 'products' | 'announcements' | 'settings';

const blank: CmsRecord = { id: '', title: '', content: '', createdAt: '', updatedAt: '' };

const Admin = () => {
  const [loggedIn, setLoggedIn] = useState(() => sessionStorage.getItem('cloudox_admin_ok') === '1');
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [tab, setTab] = useState<Tab>('pages');
  const [pages, setPages] = useState<CmsRecord[]>([]);
  const [reviews, setReviews] = useState<CmsRecord[]>([]);
  const [plans, setPlans] = useState<CmsRecord[]>([]);
  const [products, setProducts] = useState<CmsRecord[]>([]);
  const [announcements, setAnnouncements] = useState<CmsRecord[]>([]);

  const [draft, setDraft] = useState<CmsRecord>(blank);
  const [adminProfile, setAdminProfile] = useState<AdminProfile>({ name: 'CloudOX Admin', photoUrl: '' });
  const [announcementText, setAnnouncementText] = useState('');

  useEffect(() => {
    if (!loggedIn) return;
    const u1 = subscribeCmsCollection('pages', setPages);
    const u2 = subscribeCmsCollection('reviews', setReviews);
    const u3 = subscribeCmsCollection('plans', setPlans);
    const u4 = subscribeCmsCollection('products', setProducts);
    const u5 = subscribeCmsCollection('announcements', setAnnouncements);
    const u6 = subscribeAdminProfile(setAdminProfile);
    const u7 = subscribeSetting('announcement', setAnnouncementText);
    return () => { u1(); u2(); u3(); u4(); u5(); u6(); u7(); };
  }, [loggedIn]);

  const sectionMap = useMemo(() => ({ pages, reviews, plans, products, announcements }), [pages, reviews, plans, products, announcements]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (loginId === ADMIN_CREDENTIALS.id && loginPassword === ADMIN_CREDENTIALS.password) {
      setLoggedIn(true);
      sessionStorage.setItem('cloudox_admin_ok', '1');
    } else {
      alert('Invalid admin credentials.');
    }
  };

  const handleSeedPages = async () => {
    for (const page of seedPages) {
      await upsertCms('pages', page);
    }
    alert('Pages seeded successfully.');
  };

  const saveDraft = async () => {
    if (!draft.title.trim()) return;
    const now = new Date().toISOString();
    const target = tab as Exclude<Tab, 'settings'>;

    if (target === 'pages' && !draft.id.trim()) {
      const autoId = pathToId('/' + draft.title.toLowerCase().replace(/\s+/g, '-') + '/');
      await upsertCms('pages', { ...draft, id: autoId, createdAt: now, updatedAt: now });
    } else if (draft.id) {
      await upsertCms(target, { ...draft, createdAt: draft.createdAt || now, updatedAt: now });
    } else {
      await createCms(target, draft.title, draft.content);
    }

    setDraft(blank);
  };

  const logout = () => {
    sessionStorage.removeItem('cloudox_admin_ok');
    setLoggedIn(false);
  };

  if (!loggedIn) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
        <form onSubmit={handleLogin} className="w-full rounded-xl border border-white/10 bg-[#0f1728] p-6 text-white">
          <h1 className="mb-5 text-2xl font-bold text-cyan-300">Admin Login</h1>
          <p className="mb-3 text-sm text-white/70">Only /admin is protected with CloudOX credentials.</p>
          <input className="mb-3 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="Admin ID" value={loginId} onChange={(e) => setLoginId(e.target.value)} />
          <input className="mb-4 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="Password" type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
          <button className="w-full rounded bg-cyan-400 py-2 font-semibold text-black">Login</button>
        </form>
      </div>
    );
  }

  const entries = sectionMap[tab as keyof typeof sectionMap] || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 text-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-cyan-300">CloudOX Admin Panel</h1>
        <button onClick={logout} className="rounded border border-white/30 px-3 py-1">Logout</button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {(['pages', 'reviews', 'plans', 'products', 'announcements', 'settings'] as Tab[]).map((x) => (
          <button key={x} onClick={() => setTab(x)} className={`rounded px-3 py-1 text-sm ${tab === x ? 'bg-cyan-400 text-black' : 'bg-white/10'}`}>
            {x}
          </button>
        ))}
      </div>

      {tab === 'settings' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <h3 className="mb-3 text-lg font-semibold">Global announcement</h3>
            <textarea className="mb-3 min-h-24 w-full rounded border border-white/20 bg-black/30 p-2" value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} />
            <button onClick={async () => { await updateSetting('announcement', announcementText); await upsertCms('announcements', { id: 'announcement', title: 'Site Announcement', content: announcementText, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); }} className="rounded bg-cyan-400 px-4 py-2 text-black">Save announcement</button>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <h3 className="mb-3 text-lg font-semibold">Admin profile</h3>
            <input className="mb-2 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="Admin name" value={adminProfile.name} onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })} />
            <input className="mb-3 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="Photo URL" value={adminProfile.photoUrl} onChange={(e) => setAdminProfile({ ...adminProfile, photoUrl: e.target.value })} />
            <button onClick={() => updateAdminProfile(adminProfile)} className="rounded bg-cyan-400 px-4 py-2 text-black">Save admin profile</button>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 md:col-span-2">
            <h3 className="mb-3 text-lg font-semibold">Page seeding</h3>
            <p className="mb-3 text-sm text-white/70">This creates all requested paths so you can edit each from DB.</p>
            <button onClick={handleSeedPages} className="rounded bg-cyan-400 px-4 py-2 text-black">Seed listed pages</button>
            <div className="mt-3 grid gap-1 text-xs text-white/70 md:grid-cols-2">
              {PAGE_PATHS.map((p) => <div key={p.path}>{p.path}</div>)}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <h3 className="mb-3 text-lg font-semibold">{tab} editor</h3>
            <input className="mb-2 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="ID (optional for new entries)" value={draft.id} onChange={(e) => setDraft({ ...draft, id: e.target.value })} />
            <input className="mb-2 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <textarea className="mb-3 min-h-44 w-full rounded border border-white/20 bg-black/30 p-2" placeholder="Content" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} />
            <button onClick={saveDraft} className="rounded bg-cyan-400 px-4 py-2 text-black">Save</button>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <h3 className="mb-3 text-lg font-semibold">Existing records</h3>
            <div className="max-h-[520px] space-y-2 overflow-auto pr-1">
              {entries.map((entry) => (
                <div key={entry.id} className="rounded border border-white/10 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-cyan-200">{entry.title}</p>
                      <p className="text-xs text-white/50">ID: {entry.id}</p>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => setDraft(entry)} className="rounded bg-white/10 px-2 py-1">Edit</button>
                      <button onClick={() => deleteCms(tab as Exclude<Tab, 'settings'>, entry.id)} className="rounded bg-red-500/80 px-2 py-1">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
