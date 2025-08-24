"use server";

import { MenuItem } from "@prisma/client";
import { prisma } from "./prisma.service";

export const getMenuItems = async (): Promise<MenuItem[]> => {
  return prisma.menuItem.findMany();
};
