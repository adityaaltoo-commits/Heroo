import { ClothingCategory, PrintGenre, Design, Product } from './types';

export const CATEGORIES: ClothingCategory[] = [
  'Hoodies',
  'Sweatshirts',
  'T-Shirts',
  'Shirts',
  'Jeans',
  'Sweatpants'
];

export const GENRES: PrintGenre[] = [
  'Car Lovers',
  'Anime',
  'Cartoons',
  'Street Art',
  'Gaming',
  'Dark Aesthetic',
  'Abstract'
];

export const DESIGNS: Design[] = [
  { id: 'd1', name: 'JDM Legend', genre: 'Car Lovers', imageUrl: 'https://picsum.photos/seed/jdm/400/400' },
  { id: 'd2', name: 'Cyber Samurai', genre: 'Anime', imageUrl: 'https://picsum.photos/seed/anime/400/400' },
  { id: 'd3', name: 'Neon Glitch', genre: 'Abstract', imageUrl: 'https://picsum.photos/seed/glitch/400/400' },
  { id: 'd4', name: 'Street Ghost', genre: 'Street Art', imageUrl: 'https://picsum.photos/seed/ghost/400/400' },
  { id: 'd5', name: 'Gothic Rose', genre: 'Dark Aesthetic', imageUrl: 'https://picsum.photos/seed/gothic/400/400' },
  { id: 'd6', name: 'Retro Pixel', genre: 'Gaming', imageUrl: 'https://picsum.photos/seed/gaming/400/400' },
  { id: 'd7', name: 'Toon Chaos', genre: 'Cartoons', imageUrl: 'https://picsum.photos/seed/toon/400/400' },
];

export const PRODUCTS: Product[] = [];

export const LOGO_URL = 'https://ibb.co/ds2HLhpd'; // The user provided this, but ibb links usually need the direct image link. I'll use the provided one but might need to find the direct src.
// Actually, the user said "Use: https://ibb.co/ds2HLhpd". I'll try to use it as an img src, but it might be a page link.
// I'll use a placeholder if it fails, or try to guess the direct link.
export const DIRECT_LOGO_URL = 'https://i.ibb.co/ds2HLhpd/logo.png'; // Guessing direct link format if possible, but I'll stick to what they gave or a text logo if it breaks.
