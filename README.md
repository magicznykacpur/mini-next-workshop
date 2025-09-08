# Next Mini Workshop

This is a starter repository for a Next app router fullstack project.
We'll be using prisma with postgres for our database, shadcn and tailwind for our styling,
and app router approach for routing.

There's a `docker-compose.yaml` already prepared with postgres db on it. Before
running our app with `npm run dev` run `docker compose up -d` to spin up the database.

Also remember to create a copy of `.env.example` for your `.env`. The correct
values are already there.

## Steps

### Setup DB with prisma

First thing we need to do is to install the required dependencies which are:

- `prisma` as a dev dependency
- `@prisma/client` as regular depenencies

After that we are ready to create a schema file for our database. Lets create a
directory in the root called `prisma` and over there create a file called `schema.prisma`

We need to instruct prisma how to connect to our database, which provider to use
and how to connect to our database.

```
generator client {
    provider = "prisma-client-js"
}

datasource db {
    provider = "postgresql"
    url      = env("DB_URL")
}

```

We're intentionally omitting the `output` param in the generator schema. We want
our generated stuff to live in `node_modules` no need to keep it on our repository
or omit it with `.gitignore`.

Next we we can provide an actual schema for our database. We'll create a simple
restaurant app for managing orders. Our users will be able to create an order
consisted of a number of predefined meals, view all meals that have been ordered
as well as view a single order.

```
model MenuItem {
    id         Int         @id @default(autoincrement())
    publicId   String      @unique @default(uuid())
    price      Float
    mealName   String      @unique
    createdAt  DateTime    @default(now())
    updatedAt  DateTime    @updatedAt
    orderMeals OrderMeal[]
}

model OrderMeal {
    id         Int      @id @default(autoincrement())
    amount     Int
    createdAt  DateTime @default(now())
    updatedAt  DateTime @updatedAt
    menuItem   MenuItem @relation(fields: [menuItemId], references: [id])
    menuItemId Int
    order      Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
    orderId    Int
}

model Order {
    id         Int         @id @default(autoincrement())
    publicId   String      @default(uuid())
    total      Float
    createdAt  DateTime    @default(now())
    updatedAt  DateTime    @updatedAt
    orderMeals OrderMeal[]
}

```

As you can see we're defining 3 different models with the prisma schema types.
We'll have our base `Meal` which is a representation of a menu item, an `OrderMeal`
which represents a meal being ordered (duh), and a whole order. Prisma let's us
define the relations very easily so we can focus on our business logic.

We're going to want some meals to work with on our menu when we run our app. We need
to seed our database when the initial migration runs. Let's create a prisma service
that our app will be using for the rest of the development.

Create `prisma.service.ts` in `src/services`

```
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

And then we can create our seed script. Create `seed.ts` in `prisma/`. Mine has those meals:

```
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

```

We'll also create a `prisma.config.ts` in our root directory, so that we can tell
prisma where to look for the seed script. We'll need to manually load env vars
over there.

```
import "dotenv/config";
import type { PrismaConfig } from "prisma";

export default {
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "npx tsx prisma/seed.ts",
  },
} satisfies PrismaConfig;
```

Next we need to actually create a migration and migrate our database to represent
the schema we've created. We can do that by running `npx prisma migrate dev --name init`.
We'll give it a simple name of `init` so we know that it's the first migration.

If you look carefully when the migration is complete prisma auto runs the generation
of our types. Neat! However if you need to regenerate
for some reason, idk, you've deleted node_modules, just run `npx prisma generate`.

Now let's run the seed command `npx prisma db seed`.

Now that we have our database migrated, our types ready, and some meals in database
we can start fleshing out our frontend and integrate it with the backend.

### Routing

Next provides two ways of routing in their framework. App routing and page routing.
On this workshop we'll be doing app routing, which is a directory based routing.

Every directory we put under `/app` is going to be it's own route. That said every
route needs a `layout` and a `page`. These are (preferably) SSR components that serve
as entry points to our routes.

Nesting routes is as simple as nesting directories. Want to omit a directory from routing?
Just put some `( )` around it. Want a slug? Just `[slug]` it. Need an interpolation slug?
`[...slug]` is the way to go. Routing made easy.

So right now in our `/app` we have a base `layout.tsx` a `page.tsx`. They are what is
going to be rendered at `localhost:3000/`.

For now lets keep it this way, we'll create an `order-details/:id` route later.

Firs, lets create a header, some way to create our orders, display them and refresh
whenever a new order appears in our database.

### Shadcn and tailwind

If you haven't heard about shadcn or tailwind yet, boy do I have some good news for you.

Shadcn is a component library which let's you install components directly in your `src`.
It uses tailwind for styling and radix for handling interactions. Basically it's awesome.

Since I've used the tailwind option to crete this app, we already have it installed and setup,
but in order to get some shadcn components we're gonna need to install them first. We'll get to that
when we actually need one.

#### Header

- Create a `header.tsx` in `src/components/ui`

Mine looks something like this

```
import Link from "next/link";

const Header = () => (
  <header className="border-b-1 dark:border-white">
    <div className="flex justify-between max-w-[1600px] mx-auto p-8">
      <Link href="/" className="text-2xl">
        Next Restaurant
      </Link>
    </div>
  </header>
);

export default Header;

```

Next we want to actually display it on our page, so let's put it in our main layout

```
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />

        {children}
      </body>
    </html>
  );
}
```

#### Order manager

Now lets add our order manager component. We'll use a shadcn dialog component, we'll also need
a form, a select, a button and and input, lets add all of those.

```
npx shadcn@latest add dialog
npx shadcn@latest add form
npx shadcn@latest add select
npx shadcn@latest add button
npx shadcn@latest add input
```

Adding shadcn's form installs react-hook-form and zod automatically. Awesome.

Create `order-manager.tsx` in `components/order-manager`

Here's mine

```
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import OrderForm from "./order-form";
import { getMenuItems } from "@/services/meal.service";

const OrderManager = async () => {
  const menuItems = await getMenuItems();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Create order</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>New order</DialogTitle>
        <OrderForm menuItems={menuItems} />
      </DialogContent>
    </Dialog>
  );
};

export default OrderManager;
```

As you can see we are getting our menu items from an async function which is defined in the menu item service.

You can create it, it basically grabs all of the menu items from our menu item table.

```
"use server";

import { MenuItem } from "@prisma/client";
import { prisma } from "./prisma.service";

export const getMenuItems = async (): Promise<MenuItem[]> => {
  return prisma.menuItem.findMany();
};

```

Mind the `"use server"` at the top. We strictly tell next that this is supposed to be ran
on server side only!.

Now we can move on to our `order-form`. Create `order-form.tsx` in `components/order-manager/`.

Mine looks something like this

```
"use client";

import { Form, FormField } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { MenuItem } from "@prisma/client";
import { X } from "lucide-react";
import { ChangeEvent } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod/v4";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { createOrder } from "@/services/order.service";
import { createManyOrderMeals } from "@/services/order-meal.service";

const schema = z.object({
  orderMeals: z.array(
    z.object({ menuItemId: z.string().min(1), amount: z.number().min(1) })
  ),
});

type OrderFormType = z.infer<typeof schema>;

type OrderFormProps = {
  menuItems: MenuItem[];
};

const emptyMeal = { menuItemId: "", amount: 1 };

const OrderForm = ({ menuItems }: OrderFormProps) => {
  const form = useForm<OrderFormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      orderMeals: [emptyMeal],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "orderMeals",
  });

  const addEmptyMeal = () => append(emptyMeal);

  const onSubmit = async (values: OrderFormType) => {
    const orderMeals = values.orderMeals.map((orderMeal) => ({
      ...orderMeal,
      menuItemId: Number(orderMeal.menuItemId),
    }));

    const total = orderMeals.reduce(
      (acc, curr) =>
        acc +
        menuItems.find((item) => item.id === Number(curr.menuItemId))!.price *
          curr.amount,
      0
    );

    const { id: orderId } = await createOrder(total);
    await createManyOrderMeals(orderId, orderMeals);

    remove()
    append(emptyMeal)
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col">
        {fields.map((orderMeal, index) => (
          <div key={orderMeal.id} className="flex items-center gap-4 mb-4 mt-2">
            <FormField
              name={`orderMeals.${index}.menuItemId`}
              control={form.control}
              render={({ field }) => (
                <Select onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a meal" />
                  </SelectTrigger>
                  <SelectContent>
                    {menuItems.map((item) => (
                      <SelectItem key={item.id} value={`${item.id}`}>
                        <div className="flex gap-2">
                          <span>{item.mealName}</span>
                          <span>$ {item.price}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />

            <FormField
              name={`orderMeals.${index}`}
              control={form.control}
              render={() => (
                <Input
                  type="number"
                  className="w-1/6"
                  defaultValue="1"
                  min={1}
                  onChange={(event: ChangeEvent<HTMLInputElement>) =>
                    form.setValue(
                      `orderMeals.${index}.amount`,
                      Number(event.target.value)
                    )
                  }
                />
              )}
            />

            {fields.length > 1 && (
              <Button
                variant="outline"
                type="button"
                onClick={() => remove(index)}
              >
                <X className="text-destructive" />
              </Button>
            )}
          </div>
        ))}

        <Button
          type="button"
          className="mt-4 mb-8 w-1/3"
          onClick={addEmptyMeal}
        >
          Add meal
        </Button>

        <Button type="submit" disabled={!form.formState.isValid}>
          Create order
        </Button>
      </form>
    </Form>
  );
};

export default OrderForm;

```

If you take a look a the `onSubmit` method you can see that we have two functions
being called that we haven't implemented yet. Let's do that now!

Create `order.service.ts` in `services/`

```
"use server";

import { prisma } from "./prisma.service";

export const createOrder = async (total: number) => {
  return prisma.order.create({ data: { total }, select: { id: true } });
};

```

And we're gonna need `order-meal.service.ts` in `services/` as well

```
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

```

Great! Now our app is able to:

- create new orders with meals that are being pulled from the database

and that's pretty much it. Lets see our work on the frontend, we're gonna create
some display for our `OrderMeals`

Create a new directory in `components` I called mine `orders`. In there we can create
two files: `order-meal.tsx` and `order.tsx`

`order.tsx`

```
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

type OrderProps = Omit<PrismaOrder, "id" | "updatedAt"> & {
  orderMeals: OrderMealWithMenuItem[];
};

const Order = ({ publicId, total, createdAt, orderMeals }: OrderProps) => (
  <Card className="mb-4">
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
);

export default Order;

```

`order-meal.tsx`

```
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

```

Next we need a method to grab our orders with necessary relations, so in `order.service.ts`
we add this function

```
export type OrderWithOrderMeals = Prisma.OrderGetPayload<{
  include: { orderMeals: { include: { menuItem: true } } };
}>;

export const getOrders = async (): Promise<OrderWithOrderMeals[]> => {
  return prisma.order.findMany({
    include: { orderMeals: { include: { menuItem: true } } },
  });
};

```

Now we go back to our `src/app/page.tsx` and modify it as such

```
import Order from "@/components/orders/order";
import { getOrders } from "@/services/order.service";

const Home = async () => {
  const orders = await getOrders();

  return (
    <div className="flex flex-col p-8">
      {orders.map(({ publicId, createdAt, orderMeals, total }, index) => (
        <Order
          key={index}
          publicId={publicId}
          createdAt={createdAt}
          orderMeals={orderMeals}
          total={total}
        />
      ))}
    </div>
  );
};

export default Home;

```

And boom! We have all of our orders displayed! But it's lame to refresh everytime a new
order is added, so let's fix that.

After we create our `order-meals` we can use `revalidatePath` from `next/cache`

```
"use server";

import { OrderMeal } from "@prisma/client";
import { prisma } from "./prisma.service";
import { revalidatePath } from "next/cache";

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

```

And now the page runs a revalidation on every successful order-meals creation.

#### Order page

So now that we have all of our components ready, we can move on to nested routes.
Next provides a neat way to nest your routes when using the app router. All you need
to do is to create a `app/order/[slug]` directory.

Over there we create another `page.tsx`. Mine looks like this:

```
import DeleteOrderDialog from "@/components/orders/delete-order-dialog";
import OrderMeal from "@/components/orders/order-meal";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOrderByPublicId } from "@/services/order.service";

type OrderPageProps = { params: { slug: string } };

const OrderPage = async ({ params }: OrderPageProps) => {
  const { slug } = await params;
  const order = await getOrderByPublicId(slug);

  if (!order)
    return (
      <div className="flex flex-col items-center justify-center p-12 text-xl">
        Order not found...
      </div>
    );

  const { id, publicId, createdAt, orderMeals, total } = order;

  return (
    <div className="flex flex-col items-center justify-center p-12">
      <Card className="min-w-[700px] mb-4">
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

      <DeleteOrderDialog id={id} />
    </div>
  );
};

export default OrderPage;

```

It's a server component so we can fetch the order by the `slug` which is the order's public id.
I've also added a possibility to delete the order via a dialog:

```
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteOrder } from "@/services/order.service";
import { useRouter } from "next/navigation";
import { useState } from "react";

type DeleteOrderDialogProps = {
  id: number;
};

const DeleteOrderDialog = ({ id }: DeleteOrderDialogProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const onDeleteButtonClick = async () => {
    deleteOrder(id);
    
    router.push("/");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="flex w-full justify-end max-w-[700px]">
          <Button variant="destructive" size="lg">
            Delete order
          </Button>
        </div>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} showCloseButton={false}>
        <DialogTitle className="text-destructive text-base">
          Are you sure you want to delete this order?
        </DialogTitle>
        <div className="font-semibold my-4">
          Proceeding with this action will permamently delete this order. Are
          you sure you want to continue?
        </div>
        <div className="flex gap-4 justify-end">
          <Button className="px-8" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="px-8"
            onClick={onDeleteButtonClick}
          >
            Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteOrderDialog;

```

This on the other hand is a client component. Dialog's from shadcn can only be 
rendered on the client's side. That's why we pass the order id to id, so that
we can call the delete method form our order service.

```
export const deleteOrder = async (id: number) => {
  await prisma.order.delete({ where: { id } });
  
  revalidatePath("/");
};

```

We also do a `revalidatePath` to make sure that we have a fresh batch of orders
on our main page.


# End credits

This pretty much concludes the mini workshop. Hit me up if you need some help.
