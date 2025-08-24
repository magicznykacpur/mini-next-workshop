import Link from "next/link";
import OrderManager from "./order-manager/order-manager";

const Header = () => (
  <header className="border-b-1 dark:border-white">
    <div className="flex justify-between max-w-[1600px] mx-auto p-8">
      <Link href="/" className="text-2xl">
        Next Restaurant
      </Link>

      <OrderManager />
    </div>
  </header>
);

export default Header;
