export const ADMIN_ENTITY_CONFIG = {
  categories: {
    tKey: 'categories',
    hrefList: '/admin/categories',
    hrefNew: '/admin/categories/new',
    showProducts: true,
  },
  occasions: {
    tKey: 'occasions',
    hrefList: '/admin/occasions',
    hrefNew: '/admin/occasions/new',
    showProducts: false,
  },
} as const;

export type AdminEntityName = keyof typeof ADMIN_ENTITY_CONFIG;

export interface EntityListRow {
  id: string;
  title: string;
  image: string;
  immutable: boolean;
  productCount?: number;
}

export interface EntityListResult {
  data: EntityListRow[];
  totalPages: number;
  total: number;
}

export const ENTITY_LIST_PAGE_LIMIT = 10;