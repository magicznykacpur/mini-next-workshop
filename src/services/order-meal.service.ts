"use server";

import { OrderMeal, Prisma } from "@prisma/client";
import { prisma } from "./prisma.service";
import { revalidatePath } from "next/cache";

export type OrderMealWithMenuItem = Prisma.OrderMealGetPayload<{
  include: { menuItem: true };
}>;

export const createManyOrderMeals = async (
  orderId: number,
  orderMealsRequest: Omit<
    OrderMeal,
    "id" | "orderId" | "createdAt" | "updatedAt"
  >[]
) => {
  const orderMeals = orderMealsRequest.map((orderMeal) => ({
    ...orderMeal,
    orderId,
  }));

  await prisma.orderMeal.createMany({ data: orderMeals });

  revalidatePath("/");
};
