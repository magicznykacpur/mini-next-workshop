"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "./prisma.service";

export const createOrder = async (total: number) => {
  return prisma.order.create({ data: { total }, select: { id: true } });
};

export type OrderWithOrderMeals = Prisma.OrderGetPayload<{
  include: { orderMeals: { include: { menuItem: true } } };
}>;

export const getOrders = async (): Promise<OrderWithOrderMeals[]> => {
  return prisma.order.findMany({
    include: { orderMeals: { include: { menuItem: true } } },
  });
};
