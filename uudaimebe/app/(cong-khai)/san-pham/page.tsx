import { layTatCaSanPham } from "@/server/cong-khai/san-pham";

import ProductCatalog from "./components/ProductCatalog";

export default async function SanPhamPage() {
  const products = await layTatCaSanPham();

  return <ProductCatalog products={products} />;
}
