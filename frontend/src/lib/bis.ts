interface CategoryRef {
  slug?: string | null;
  name?: string | null;
}

interface ProductLike {
  category?: CategoryRef | null;
  subCategory?: CategoryRef | null;
}

export const isAhdProduct = (product: ProductLike | null | undefined): boolean =>
  [product?.category, product?.subCategory].some((ref) =>
    /ahd/i.test(`${ref?.slug ?? ""} ${ref?.name ?? ""}`)
  );
