import { prisma } from "../src/services/prisma.service";
import { MenuItem } from "@prisma/client";

const menuItems: Omit<
  MenuItem,
  "id" | "publicId" | "createdAt" | "updatedAt"
>[] = [
  {
    mealName: "Schabowe",
    price: 21.37,
  },
  {
    mealName: "Pierogi z mięsem",
    price: 19.99,
  },
  { mealName: "Jajka sadzone", price: 12.99 },
  {
    mealName: "Pomidorowa",
    price: 16.99,
  },
  {
    mealName: "Rosół",
    price: 16.99,
  },
];

const main = async () => {
  await prisma.menuItem.createMany({ data: menuItems });
};

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
