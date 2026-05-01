import ProductDetailsClient from "../../../../components/shop/ProductDetailsClient";

export const revalidate = 60;

export default function ProductDetailsPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  return <ProductDetailsClient slug={params.slug} locale={params.locale} />;
}
