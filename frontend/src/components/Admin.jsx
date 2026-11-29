
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  stock: ''
};

const Admin = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = async () => {
    setLoading(true);

    try {
      const response = await axios.get(`${API}/api/products`);
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error('Could not load products');
      console.error(error);
    }

    try {
      const response = await axios.get(`${API}/api/orders`, { headers });
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Orders:', error.response?.data || error.message);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    const product = {
      ...form,
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock)
    };

    if (!product.name || !Number.isFinite(product.price) ||
        product.price <= 0 || !Number.isInteger(product.stock) ||
        product.stock < 0) {
      toast.error('Enter a valid name, price and stock quantity');
      return;
    }

    setSaving(true);

    try {
      const response = await axios.post(
        `${API}/api/products`,
        product,
        { headers }
      );

      setProducts((previous) => [...previous, response.data]);
      setForm(emptyProduct);
      toast.success('Product added successfully');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not add product');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await axios.delete(`${API}/api/products/${id}`, { headers });
      setProducts((previous) => previous.filter((p) => p.id !== id));
      toast.success('Product deleted');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not delete product');
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-red-600 dark:text-white mb-8">
          Admin Dashboard
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
            <p className="text-gray-500 dark:text-gray-300">Total Products</p>
            <p className="text-3xl font-bold dark:text-white">{products.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow">
            <p className="text-gray-500 dark:text-gray-300">Your Orders</p>
            <p className="text-3xl font-bold dark:text-white">{orders.length}</p>
          </div>
        </div>

        <section className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 mb-8">
          <h2 className="text-xl font-bold dark:text-white mb-5">
            Add New Product
          </h2>

          <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="Product name" required className="p-3 border rounded-lg dark:bg-gray-700 dark:text-white" />

            <input name="category" value={form.category} onChange={handleChange}
              placeholder="Category" className="p-3 border rounded-lg dark:bg-gray-700 dark:text-white" />

            <input name="price" type="number" min="0.01" step="0.01"
              value={form.price} onChange={handleChange}
              placeholder="Price" required className="p-3 border rounded-lg dark:bg-gray-700 dark:text-white" />

            <input name="stock" type="number" min="0" step="1"
              value={form.stock} onChange={handleChange}
              placeholder="Stock quantity" required className="p-3 border rounded-lg dark:bg-gray-700 dark:text-white" />

            <input name="image" value={form.image} onChange={handleChange}
              placeholder="Product image URL" className="p-3 border rounded-lg dark:bg-gray-700 dark:text-white sm:col-span-2" />

            <textarea name="description" value={form.description}
              onChange={handleChange} placeholder="Product description"
              rows="3" className="p-3 border rounded-lg dark:bg-gray-700 dark:text-white sm:col-span-2" />

            <button disabled={saving} type="submit"
              className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg font-semibold disabled:opacity-50 sm:col-span-2">
              {saving ? 'Adding product...' : 'Add Product'}
            </button>
          </form>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-xl shadow p-6 mb-8">
          <h2 className="text-xl font-bold dark:text-white mb-5">
            Product Catalogue
          </h2>

          {loading ? (
            <p className="dark:text-white">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-300">
              No products yet. Add your first product above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b dark:border-gray-600 dark:text-gray-200">
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b dark:border-gray-700 dark:text-white">
                      <td className="p-3">{product.name}</td>
                      <td className="p-3">{product.category || 'General'}</td>
                      <td className="p-3">${Number(product.price).toFixed(2)}</td>
                      <td className="p-3">{product.stock}</td>
                      <td className="p-3">
                        <button onClick={() => handleDelete(product.id)}
                          className="text-red-600 hover:text-red-800 font-semibold">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h2 className="text-xl font-bold dark:text-white mb-5">
            Orders
          </h2>

          {orders.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-300">
              No orders yet. Orders will appear here after customers complete checkout.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b dark:border-gray-600 dark:text-gray-200">
                    <th className="p-3">Order ID</th>
                    <th className="p-3">User ID</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b dark:border-gray-700 dark:text-white">
                      <td className="p-3">{order.id}</td>
                      <td className="p-3">{order.user_id}</td>
                      <td className="p-3">{order.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Admin;
