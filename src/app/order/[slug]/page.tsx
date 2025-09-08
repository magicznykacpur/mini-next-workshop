import DeleteOrderDialog from "@/components/orders/delete-order-dialog";
import OrderMeal from "@/components/orders/order-meal";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOrderByPublicId } from "@/services/order.service";

type OrderPageProps = { params: { slug: string } };

const OrderPage = async ({ params }: OrderPageProps) => {
  const { slug } = await params;
  const order = await getOrderByPublicId(slug);

  if (!order)
    return (
      <div className="flex flex-col items-center justify-center p-12 text-xl">
        Order not found...
      </div>
    );

  const { id, publicId, createdAt, orderMeals, total } = order;

  return (
    <div className="flex flex-col items-center justify-center p-12">
      <Card className="min-w-[700px] mb-4">
        <CardHeader>
          <CardTitle className="flex gap-2 mb-2">
            <span>Order ID:</span>
            <span className="font-light">{publicId}</span>
          </CardTitle>
          <CardDescription className="flex gap-2">
            <span>This order was created at:</span>
            <span className="dark:text-white font-semibold">
              {createdAt.toLocaleDateString()}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {orderMeals.map(({ menuItem, amount }, index) => (
            <OrderMeal key={index} menuItem={menuItem} amount={amount} />
          ))}
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <span>Total:</span>
          <span className="text-green-300">$ {total}</span>
        </CardFooter>
      </Card>

      <DeleteOrderDialog id={id} />
    </div>
  );
};

export default OrderPage;
