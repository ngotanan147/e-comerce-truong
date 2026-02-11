import { OrderConfirmationPage } from "@/features/cart/components/order-confirmation-page";

type OrderConfirmationRouteProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CartOrderConfirmationPage({
  searchParams,
}: OrderConfirmationRouteProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  return <OrderConfirmationPage searchParams={resolvedSearchParams} />;
}
