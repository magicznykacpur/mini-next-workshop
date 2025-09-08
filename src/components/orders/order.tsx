import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OrderMealWithMenuItem } from "@/services/order-meal.service";
import { Order as PrismaOrder } from "@prisma/client";
import OrderMeal from "./order-meal";
import Link from "next/link";

type OrderProps = Omit<PrismaOrder, "id" | "updatedAt"> & {
  orderMeals: OrderMealWithMenuItem[];
};

const Order = ({ publicId, total, createdAt, orderMeals }: OrderProps) => (
  <Link href={`/order/${publicId}`}>
    <Card className="mb-4 hover:shadow-accent-foreground">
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
  </Link>
);

export default Order;
