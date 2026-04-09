export type ClothingCategory = 'Hoodies' | 'Sweatshirts' | 'T-Shirts' | 'Shirts' | 'Jeans' | 'Sweatpants';

export type PrintGenre = 
  | 'Car Lovers' 
  | 'Anime' 
  | 'Cartoons' 
  | 'Street Art' 
  | 'Gaming' 
  | 'Dark Aesthetic' 
  | 'Abstract';

export interface Design {
  id: string;
  name: string;
  genre: PrintGenre;
  imageUrl: string;
}

export interface Product {
  id: string;
  name: string;
  brand?: string; // Brand name
  category: ClothingCategory;
  genre: PrintGenre;
  genres: string[]; // For filtering
  price: number;
  description: string;
  images: string[];
  sizes: string[];
  isNew?: boolean;
  isTrending?: boolean;
  stock?: number;
  createdAt?: any;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
  selectedDesign?: Design;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'accepted' | 'declined' | 'shipped';
  createdAt: any;
  customerName: string;
  customerEmail: string;
}
