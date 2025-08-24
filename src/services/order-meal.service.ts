"use server";

import { OrderMeal } from "@prisma/client";
import { prisma } from "./prisma.service";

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
};
