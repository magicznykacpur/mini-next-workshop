import { MenuItem, OrderMeal as PrismaOrderMeal } from "@prisma/client";

type OrderMealProps = Omit<
  PrismaOrderMeal,
  "id" | "menuItemId" | "createdAt" | "updatedAt" | "orderId"
> & { menuItem: MenuItem };

const OrderMeal = ({ menuItem: { mealName, price }, amount }: OrderMealProps) => {
  return (
    <div className="flex flex-col">
      <div className="flex gap-2">
        <span>{mealName}</span>
        <span className="font-semibold">$ {price}</span>
        <span>-</span>
        <span className="font-semibold">{amount}</span>
      </div>
    </div>
  );
};

export default OrderMeal;
