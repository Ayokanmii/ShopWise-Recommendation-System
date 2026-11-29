import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from './CartContext';

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const Welcome = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_API_URL}/api/products`)
      .then(({ data }) =>
        setProducts(Array.isArray(data) ? data : [])
      )
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ].slice(0, 4);

  const featured = products.slice(0, 4);

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white">

      <section className="bg-gradient-to-br from-gray-950 via-gray-900 to-red-950 text-white">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">

          <div>
            <p className="uppercase tracking-[.25em] text-red-300 text-sm mb-4">
              Discover your everyday style
            </p>

            <h1 className="text-4xl md:text-6xl font-black leading-tight">
              Good finds.
              <br />
              <span className="text-red-400">
                Better everyday.
              </span>
            </h1>

            <p className="mt-6 text-gray-300 text-lg max-w-xl">
              Explore a hand-picked collection of everyday essentials,
              useful accessories and pieces worth keeping.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                to="/products"
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-lg"
              >
                Shop the collection
              </Link>

              <Link
                to="/assistant"
                className="border border-white/40 hover:bg-white/10 px-6 py-3 rounded-lg"
              >
                Ask the AI assistant
              </Link>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
              alt="Modern retail store interior"
              className="w-full h-72 md:h-96 object-cover"
            />
          </div>

        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-14">

        <div className="flex justify-between items-end gap-4 mb-7">
          <div>
            <p className="text-red-600 font-semibold text-sm uppercase tracking-widest">
              Browse
            </p>
            <h2 className="text-3xl font-bold mt-1">
              Shop by category
            </h2>
          </div>

          <Link
            to="/products"
            className="text-red-600 font-semibold hover:underline"
          >
            View all products →
          </Link>
        </div>

        {categories.length ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Link
                key={category}
                to="/products"
                className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 hover:border-red-500 hover:-translate-y-1 transition"
              >
                <span className="text-2xl">✦</span>
                <h3 className="font-bold mt-3">{category}</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Explore collection
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">
            Categories will appear here when products are added.
          </p>
        )}

      </section>

      <section className="max-w-7xl mx-auto px-6 pb-16">

        <div className="flex justify-between items-end mb-7">
          <div>
            <p className="text-red-600 font-semibold text-sm uppercase tracking-widest">
              The edit
            </p>
            <h2 className="text-3xl font-bold mt-1">
              Featured products
            </h2>
          </div>

          <Link
            to="/products"
            className="text-red-600 font-semibold hover:underline"
          >
            Shop all →
          </Link>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading products…</p>
        ) : featured.length === 0 ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">
            No products yet. Add products from the Admin page to start your store.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p) => (
              <article
                key={p.id}
                className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm"
              >
                <img
                  src={
                    p.image ||
                    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80'
                  }
                  alt={p.name}
                  className="w-full h-56 object-cover"
                />

                <div className="p-4">
                  <p className="text-xs uppercase tracking-wider text-red-600">
                    {p.category || 'ShopWise pick'}
                  </p>

                  <h3 className="font-bold mt-1">{p.name}</h3>

                  <p className="font-bold mt-2">
                    {money(p.price)}
                  </p>

                  <button
                    onClick={() => addToCart(p)}
                    disabled={Number(p.stock) < 1}
                    className="mt-4 w-full bg-gray-900 dark:bg-red-600 text-white rounded-lg py-2.5 disabled:opacity-40"
                  >
                    {Number(p.stock) > 0
                      ? 'Add to cart'
                      : 'Out of stock'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

      </section>

      <section className="bg-red-50 dark:bg-gray-900 border-y border-red-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row justify-between gap-6 items-center">

          <div>
            <h2 className="text-2xl font-bold">
              Not sure what to pick?
            </h2>

            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Tell ShopWise AI what you need and get ideas based on your preferences.
            </p>
          </div>

          <Link
            to="/assistant"
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Get recommendations
          </Link>

        </div>
      </section>

    </main>
  );
};

export default Welcome;