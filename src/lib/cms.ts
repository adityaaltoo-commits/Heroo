import { addDoc, collection, db, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from '../firebase';

export type CmsSection = 'pages' | 'reviews' | 'plans' | 'products' | 'announcements' | 'settings';

export interface CmsRecord {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProfile {
  name: string;
  photoUrl: string;
}

export const ADMIN_CREDENTIALS = {
  id: 'CloudOX',
  password: 'pratikbhaio',
};

export const PAGE_PATHS: Array<{ path: string; title: string }> = [
  { path: '/', title: 'Home' },
  { path: '/services/minecraft-hosting/', title: 'Minecraft Hosting' },
  { path: '/services/container-hosting/', title: 'Container Hosting' },
  { path: '/services/dedicated-hosting/', title: 'Dedicated Hosting' },
  { path: '/marketplace/', title: 'Marketplace' },
  { path: '/contact/', title: 'Contact' },
  { path: '/kb/', title: 'Knowledge Base' },
  { path: '/legal/about-us/', title: 'About Us' },
  { path: '/legal/sla/client/', title: 'Client SLA' },
  { path: '/legal/sla/colocation/', title: 'Colocation SLA' },
  { path: '/legal/shulker-mc-store-tos/', title: 'Shulker MC Store TOS' },
  { path: '/legal/refund-policy/', title: 'Refund Policy' },
  { path: '/legal/copyright-policy/', title: 'Copyright Policy' },
  { path: '/legal/disclaimer/', title: 'Disclaimer' },
  { path: '/services/ddos-protection/', title: 'DDoS Protection' },
  { path: '/services/datacenter-colocation/', title: 'Datacenter Colocation' },
  { path: '/docs/devspace-cli/', title: 'Devspace CLI Docs' },
  { path: '/legal/terms-of-service/', title: 'Terms of Service' },
  { path: '/legal/privacy-policy/', title: 'Privacy Policy' },
];

export const pathToId = (path: string) => path.replace(/^\/+|\/+$/g, '').replace(/\//g, '__') || 'home';

export const seedPages: CmsRecord[] = PAGE_PATHS.map(({ path, title }) => ({
  id: pathToId(path),
  title,
  content: `${title}\n\nThis page is managed from /admin. Add the exact content, plans, legal text, and structure you need from the admin panel.`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

export const subscribeCmsCollection = (section: CmsSection, cb: (items: CmsRecord[]) => void) => {
  return onSnapshot(collection(db, section), (snapshot) => {
    cb(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CmsRecord, 'id'>) })));
  });
};

export const upsertCms = async (section: CmsSection, item: CmsRecord) => {
  const now = new Date().toISOString();
  const payload = {
    title: item.title,
    content: item.content,
    updatedAt: now,
    createdAt: item.createdAt || now,
  };
  await setDoc(doc(db, section, item.id), payload, { merge: true });
};

export const createCms = async (section: CmsSection, title: string, content: string) => {
  const now = new Date().toISOString();
  await addDoc(collection(db, section), { title, content, createdAt: now, updatedAt: now });
};

export const deleteCms = async (section: CmsSection, id: string) => {
  await deleteDoc(doc(db, section, id));
};

export const updateAdminProfile = async (profile: AdminProfile) => {
  await setDoc(doc(db, 'settings', 'adminProfile'), profile, { merge: true });
};

export const updateSetting = async (key: string, value: string) => {
  await setDoc(doc(db, 'settings', key), { value, updatedAt: new Date().toISOString() }, { merge: true });
};

export const subscribeSetting = (key: string, cb: (value: string) => void) => {
  return onSnapshot(doc(db, 'settings', key), (snap) => {
    cb((snap.data() as { value?: string } | undefined)?.value || '');
  });
};

export const subscribeAdminProfile = (cb: (profile: AdminProfile) => void) => {
  return onSnapshot(doc(db, 'settings', 'adminProfile'), (snap) => {
    const data = snap.data() as AdminProfile | undefined;
    cb(data || { name: 'CloudOX Admin', photoUrl: 'https://i.pravatar.cc/120?img=12' });
  });
};
