export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  attributes: Record<string, string>;
  variants: { id: string; title: string; price: number; available: boolean }[];
  rating: number;
  reviewCount: number;
  materials: string[];
  specs: Record<string, string>;
}
