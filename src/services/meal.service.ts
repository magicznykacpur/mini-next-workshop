"use server";

import { Meal } from "@prisma/client";
import { prisma } from "./prisma.service";

export const getMenuItems = async (): Promise<Meal[]> => {
  return prisma.meal.findMany();
};
