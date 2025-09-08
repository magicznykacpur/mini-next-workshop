import Order from "@/components/orders/order";
import { getOrders } from "@/services/order.service";

const Home = async () => {
  const orders = await getOrders();

  return (
    <div className="flex flex-col p-8">
      {orders.length === 0 && (
        <div className="flex self-center text-xl">No orders yet...</div>
      )}
      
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
