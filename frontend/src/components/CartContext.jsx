
import React, { createContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Load the saved cart when the app starts
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('shopwise-cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error('Unable to load cart:', error);
      return [];
    }
  });

  // Save cart whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('shopwise-cart', JSON.stringify(cart));
    } catch (error) {
      console.error('Unable to save cart:', error);
    }
  }, [cart]);

  // Add a product to the cart
  const addToCart = (product) => {
    if (!product || product.id === undefined || product.id === null) {
      toast.error('Unable to add this product to your cart.');
      return;
    }

    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: (Number(item.quantity) || 1) + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });

    toast.success(`${product.name} added to cart!`, {
      icon: '🛍️',
    });
  };

  // Remove a product from the cart
  const removeFromCart = (productId) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => String(item.id) !== String(productId)
      )
    );

    toast.info('Item removed from cart.');
  };

  // Update the quantity of a product
  const updateQuantity = (productId, quantity) => {
    const newQuantity = Number(quantity);

    if (!Number.isFinite(newQuantity) || newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((previousCart) =>
      previousCart.map((item) =>
        String(item.id) === String(productId)
          ? { ...item, quantity: Math.floor(newQuantity) }
          : item
      )
    );
  };

  // Empty the entire cart
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('shopwise-cart');
  };

  // Calculate total number of items
  const cartCount = cart.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  // Calculate total price
  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
