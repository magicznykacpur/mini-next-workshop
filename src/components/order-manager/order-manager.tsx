import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import OrderForm from "./order-form";
import { getMenuItems } from "@/services/menu-item.service";

const OrderManager = async () => {
  const menuItems = await getMenuItems();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Create order</Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} aria-describedby={undefined}>
        <DialogTitle>New order</DialogTitle>
        <OrderForm menuItems={menuItems} />
      </DialogContent>
    </Dialog>
  );
};

export default OrderManager;
