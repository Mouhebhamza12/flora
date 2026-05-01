export type LocalizedString = {
  en?: string;
  fr?: string;
  ar?: string;
};

export type Category = {
  id: string;
  slug: string;
  name: LocalizedString;
  description?: LocalizedString | null;
  isActive?: boolean;
  sortOrder?: number;
  colorPalette?: LocalizedString | null;
  finishing?: LocalizedString | null;
};

export type Tag = {
  id: string;
  slug: string;
  name: string;
};

export type ProductImage = {
  id: string;
  key: string;
  alt?: string | null;
  isPrimary?: boolean;
  position?: number;
};

export type Product = {
  id: string;
  slug: string;
  name: LocalizedString;
  description?: LocalizedString | null;
  colorPalette?: LocalizedString | null;
  finishing?: LocalizedString | null;
  deliveryNote?: string | null;
  priceCents: number;
  currency: string;
  isAvailable: boolean;
  isPublished: boolean;
  stock?: number;
  category?: Category | null;
  images?: ProductImage[];
  tags?: Array<{ tag: Tag }>;
};

export type PagedResponse<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

