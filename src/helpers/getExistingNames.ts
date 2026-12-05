import { Product } from '@/common/types';

export function getExistingNames(products: Product[], currentIdx?: string) {
  if (currentIdx) {
    products = products.filter((product) => (product.idx ?? product.name) !== currentIdx);
  }
  return products.map((product) => product.name);
}
