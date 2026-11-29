
import React, { useContext, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from './CartContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const formatPrice = (price) => `$${Number(price || 0).toFixed(2)}`;

const Cart = () => {
  const {
    cart,
    removeFromCart,
    clearCart,
    updateQuantity,
  } = useContext(CartContext);

  const navigate = useNavigate();
  const [checkingOut, setCheckingOut] = useState(false);

  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const totalItems = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');

    if (!token) {
      toast.info('Please log in before checking out.');
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      toast.info('Your cart is empty.');
      return;
    }

    setCheckingOut(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/checkout`,
        {
          cartItems: cart.map((item) => ({
            id: item.id,
            quantity: Number(item.quantity),
          })),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      clearCart();

      toast.success(response.data.message || 'Order placed successfully!');
      navigate('/track');
    } catch (error) {
      console.error('Checkout error:', error);

      toast.error(
        error.response?.data?.error ||
          'Checkout failed. Please try again.'
      );
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            ShopWise
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white">
            Your Shopping Cart
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Review your items before completing your order.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm dark:bg-gray-900">
            <div className="mb-4 text-6xl">🛒</div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Your cart is empty
            </h2>

            <p className="mt-3 text-gray-500 dark:text-gray-400">
              Looks like you haven't added anything yet.
              Explore our products and find something you love.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-block rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Cart products */}
            <section className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Cart Items ({totalItems})
                </h2>

                <button
                  type="button"
                  onClick={clearCart}
                  disabled={checkingOut}
                  className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
                >
                  Clear Cart
                </button>
              </div>

              {cart.map((item) => {
                const quantity = Number(item.quantity || 1);
                const stock = Number(item.stock);
                const hasStockLimit = Number.isFinite(stock);

                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-900 sm:flex-row sm:items-center"
                  >
                    <img
                      src={
                        item.image ||
                        'https://placehold.co/200x200?text=Product'
                      }
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          'https://placehold.co/200x200?text=Product';
                      }}
                      className="h-28 w-full rounded-xl bg-gray-100 object-cover sm:w-28"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        {item.category || 'ShopWise Product'}
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                        {item.name}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                        {item.description || 'Product from ShopWise.'}
                      </p>

                      <p className="mt-2 font-bold text-blue-700 dark:text-blue-400">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
                      <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-1 dark:border-gray-700">
                        <button
                          type="button"
                          disabled={checkingOut || quantity <= 1}
                          onClick={() =>
                            updateQuantity(item.id, quantity - 1)
                          }
                          aria-label={`Decrease ${item.name} quantity`}
                          className="h-8 w-8 rounded-md text-lg font-bold text-gray-700 hover:bg-gray-100 disabled:opacity-30 dark:text-white dark:hover:bg-gray-800"
                        >
                          −
                        </button>

                        <span className="min-w-5 text-center font-semibold text-gray-900 dark:text-white">
                          {quantity}
                        </span>

                        <button
                          type="button"
                          disabled={
                            checkingOut ||
                            (hasStockLimit && quantity >= stock)
                          }
                          onClick={() =>
                            updateQuantity(item.id, quantity + 1)
                          }
                          aria-label={`Increase ${item.name} quantity`}
                          className="h-8 w-8 rounded-md text-lg font-bold text-gray-700 hover:bg-gray-100 disabled:opacity-30 dark:text-white dark:hover:bg-gray-800"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-gray-900 dark:text-white">
                          {formatPrice(Number(item.price) * quantity)}
                        </p>

                        <button
                          type="button"
                          disabled={checkingOut}
                          onClick={() => removeFromCart(item.id)}
                          className="mt-2 text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              <Link
                to="/products"
                className="inline-block pt-2 font-semibold text-blue-600 hover:underline"
              >
                ← Continue Shopping
              </Link>
            </section>

            {/* Order summary */}
            <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-900">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                  <span>Items ({totalItems})</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                  <span>Shipping</span>
                  <span>Calculated separately</span>
                </div>

                <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                  <div className="flex justify-between">
                    <span className="font-bold text-gray-900 dark:text-white">
                      Subtotal
                    </span>

                    <span className="text-xl font-extrabold text-blue-700 dark:text-blue-400">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkingOut || cart.length === 0}
                className="mt-7 w-full rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {checkingOut ? 'Processing Order...' : 'Proceed to Checkout'}
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                Your order will be checked against current product stock
                before it is placed.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
};

export default Cart;
