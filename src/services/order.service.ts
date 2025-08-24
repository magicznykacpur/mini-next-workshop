"use server"

import { prisma } from "./prisma.service";

export const createOrder = async (total: number) => {
  return prisma.order.create({ data: { total }, select: { id: true } });
};
