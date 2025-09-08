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
