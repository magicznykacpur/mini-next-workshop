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
