"use server";

import { Prisma } from "@prisma/client";
import { prisma } from "./prisma.service";
import { revalidatePath } from "next/cache";

export type OrderWithOrderMeals = Prisma.OrderGetPayload<{
  include: { orderMeals: { include: { menuItem: true } } };
}>;

export const createOrder = async (total: number) =>
  prisma.order.create({ data: { total }, select: { id: true } });

export const getOrders = async (): Promise<OrderWithOrderMeals[]> =>
  prisma.order.findMany({
    include: { orderMeals: { include: { menuItem: true } } },
  });

export const getOrderByPublicId = async (
  publicId: string
): Promise<OrderWithOrderMeals | null> =>
  prisma.order.findFirst({
    where: { publicId: { equals: publicId } },
    include: { orderMeals: { include: { menuItem: true } } },
  });

export const deleteOrder = async (id: number) => {
  await prisma.order.delete({ where: { id } });
  
  revalidatePath("/");
};
