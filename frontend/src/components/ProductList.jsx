
import React, { useState, useEffect, useContext, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CartContext } from './CartContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const formatPrice = (price) =>
  `$${Number(price || 0).toFixed(2)}`;

const ProductList = () => {
  const { addToCart } = useContext(CartContext);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(`${API_URL}/api/products`);

        if (active) {
          const data = Array.isArray(response.data) ? response.data : [];
          setProducts(data);
        }
      } catch (err) {
        console.error('Products loading error:', err);

        if (active) {
          setError(
            err.response?.data?.error ||
              'We could not load the products. Please try again.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        product.name?.toLowerCase().includes(searchText) ||
        product.description?.toLowerCase().includes(searchText) ||
        product.category?.toLowerCase().includes(searchText);

      const matchesCategory =
        category === 'All' || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === 'price-low') {
      result = [...result].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    } else if (sort === 'price-high') {
      result = [...result].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    } else if (sort === 'name') {
      result = [...result].sort((a, b) =>
        String(a.name).localeCompare(String(b.name))
      );
    } else if (sort === 'stock') {
      result = [...result].sort(
        (a, b) => Number(b.stock) - Number(a.stock)
      );
    }

    return result;
  }, [products, search, category, sort]);

  const handleAddToCart = (product) => {
    if (Number(product.stock) <= 0) {
      toast.error('This product is currently out of stock.');
      return;
    }

    addToCart(product);
  };

  const closeDetails = () => setSelectedProduct(null);

  return (
    <main className="min-h-screen bg-gray-50 pb-16 dark:bg-gray-950">
      {/* Page banner */}
      <section className="bg-gradient-to-r from-gray-900 via-gray-800 to-blue-900 px-5 py-14 text-white md:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-300">
            Welcome to ShopWise
          </p>

          <h1 className="text-3xl font-extrabold md:text-5xl">
            Find something you'll love.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-300 md:text-base">
            Explore our collection of electronics, fashion, accessories
            and everyday essentials. Find your next favourite product.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-white/10 px-4 py-2">
              {products.length} products
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2">
              Multiple categories
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2">
              Easy shopping
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Search and sorting */}
        <div className="mb-7 flex flex-col gap-4 md:flex-row">
          <div className="flex-1">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, categories..."
              className="w-full rounded-xl border border-gray-200 bg-white px-5 py-4 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <div className="md:w-56">
            <label htmlFor="product-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-4 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              <option value="featured">Featured products</option>
              <option value="price-low">Price: Low to high</option>
              <option value="price-high">Price: High to low</option>
              <option value="name">Name: A to Z</option>
              <option value="stock">Most available</option>
            </select>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                category === item
                  ? 'bg-blue-600 text-white shadow'
                  : 'border border-gray-200 bg-white text-gray-700 hover:border-blue-400 hover:text-blue-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Results heading */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {category === 'All' ? 'Our Products' : category}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {filteredProducts.length} products found
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-white dark:bg-gray-900"
              >
                <div className="h-52 bg-gray-200 dark:bg-gray-800" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-5 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-10 rounded bg-gray-200 dark:bg-gray-800" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950">
            <p className="font-semibold text-red-700 dark:text-red-300">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty catalogue */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm dark:bg-gray-900">
            <div className="mb-4 text-5xl">🛍️</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Your store is waiting for products
            </h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Add products from your Admin dashboard or run the sample
              inventory SQL script.
            </p>
          </div>
        )}

        {/* No search results */}
        {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
          <div className="rounded-2xl bg-white px-6 py-16 text-center dark:bg-gray-900">
            <div className="mb-3 text-4xl">🔎</div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              No matching products
            </h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Try another search or select a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="mt-5 font-semibold text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Product cards */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const inStock = Number(product.stock) > 0;

              return (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <img
                      src={
                        product.image ||
                        'https://placehold.co/600x450?text=ShopWise+Product'
                      }
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          'https://placehold.co/600x450?text=ShopWise+Product';
                      }}
                      className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-700 shadow">
                      {product.category || 'General'}
                    </span>

                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                        inStock
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {inStock ? `${product.stock} in stock` : 'Out of stock'}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="min-h-12 text-lg font-bold text-gray-900 dark:text-white">
                      {product.name}
                    </h3>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500 dark:text-gray-400">
                      {product.description || 'Discover more about this product.'}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xl font-extrabold text-blue-700 dark:text-blue-400">
                        {formatPrice(product.price)}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-sm font-semibold text-gray-600 hover:text-blue-600 dark:text-gray-300"
                      >
                        View details
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      disabled={!inStock}
                      className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {inStock ? '🛒 Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Product details modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDetails();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-detail-title"
            className="relative my-8 grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900 md:grid-cols-2"
          >
            <button
              type="button"
              onClick={closeDetails}
              aria-label="Close product details"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl text-gray-700 shadow hover:bg-gray-100"
            >
              ×
            </button>

            <img
              src={
                selectedProduct.image ||
                'https://placehold.co/600x600?text=ShopWise+Product'
              }
              alt={selectedProduct.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  'https://placehold.co/600x600?text=ShopWise+Product';
              }}
              className="h-72 w-full object-cover md:h-full"
            />

            <div className="flex flex-col p-6 md:p-8">
              <span className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-600">
                {selectedProduct.category || 'ShopWise'}
              </span>

              <h2
                id="product-detail-title"
                className="text-2xl font-bold text-gray-900 dark:text-white"
              >
                {selectedProduct.name}
              </h2>

              <p className="mt-4 flex-1 leading-7 text-gray-600 dark:text-gray-300">
                {selectedProduct.description || 'No description available.'}
              </p>

              <p className="mt-5 text-3xl font-extrabold text-blue-700 dark:text-blue-400">
                {formatPrice(selectedProduct.price)}
              </p>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {Number(selectedProduct.stock) > 0
                  ? `${selectedProduct.stock} units available`
                  : 'Currently out of stock'}
              </p>

              <button
                type="button"
                disabled={Number(selectedProduct.stock) <= 0}
                onClick={() => {
                  handleAddToCart(selectedProduct);
                  closeDetails();
                }}
                className="mt-6 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {Number(selectedProduct.stock) > 0
                  ? '🛒 Add to Cart'
                  : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={closeDetails}
                className="mt-3 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Continue Shopping
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default ProductList;
