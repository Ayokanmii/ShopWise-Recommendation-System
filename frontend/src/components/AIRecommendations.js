
import React, {
  useState,
  useRef,
  useEffect,
  useContext,
} from 'react';

import axios from 'axios';
import { toast } from 'react-toastify';
import { CartContext } from './CartContext';

const API_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000';

const suggestedPrompts = [
  'Find fashion products under $30',
  'Recommend affordable electronics',
  'Show me products under $25',
  'Help me find a gift',
  'Recommend something for everyday use',
];

const formatPrice = (price) =>
  `$${Number(price || 0).toFixed(2)}`;

const AIRecommendations = () => {
  const { addToCart } = useContext(CartContext);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        "Hi! Welcome to ShopWise AI! 👋\n\nI'm your personal shopping assistant. I can help you discover products, find affordable options and compare items from our store.\n\nTell me what you're looking for and your budget. Let's find something you love!",
      products: [],
    },
  ]);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const handleSubmit = async (event) => {
    if (event) event.preventDefault();

    const prompt = input.trim();

    if (!prompt) {
      toast.info('Please enter what you are shopping for.');
      return;
    }

    if (loading) return;

    setMessages((previous) => [
      ...previous,
      {
        role: 'user',
        content: prompt,
      },
    ]);

    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      const response = await axios.post(
        `${API_URL}/api/recommend`,
        { prompt },
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
          timeout: 60000,
        }
      );

      const answer =
        response.data?.recommendation ||
        response.data?.message ||
        'I could not generate a recommendation. Please try again.';

      const products = Array.isArray(response.data?.products)
        ? response.data.products
        : [];

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: answer,
          products,
        },
      ]);

    } catch (error) {
      console.error('ShopWise AI error:', error);

      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        'Sorry, I could not get a recommendation. Please try again.';

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: errorMessage,
          products: [],
          error: true,
        },
      ]);

      toast.error('Unable to get recommendations.');

    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content:
          "Hello again! 👋 What would you like help finding today?",
        products: [],
      },
    ]);

    setInput('');
    toast.success('Conversation cleared.');
  };

  // Ordinary function for suggested prompts (not a React Hook)
  const handleSuggestion = (prompt) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  // Add recommended product to existing cart
  const handleAddToCart = (product) => {
    if (!product || product.id == null) {
      toast.error('Unable to add this product to your cart.');
      return;
    }

    if (Number(product.stock) <= 0) {
      toast.error('This product is out of stock.');
      return;
    }

    addToCart(product);
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900">

        {/* Header */}
        <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-blue-700 to-indigo-700 p-5 text-white md:p-6">

          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl">
              ✨
            </div>

            <div>
              <h1 className="text-lg font-bold md:text-2xl">
                ShopWise AI Assistant
              </h1>

              <p className="mt-1 text-xs text-blue-100 md:text-sm">
                Your personal shopping companion
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearChat}
            disabled={loading}
            className="shrink-0 rounded-lg border border-white/30 px-3 py-2 text-xs transition hover:bg-white/20 disabled:opacity-50 md:text-sm"
          >
            Clear Chat
          </button>
        </header>

        {/* Chat messages */}
        <section
          className="flex min-h-[450px] flex-col gap-6 overflow-y-auto p-4 md:p-8"
          aria-live="polite"
        >
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user'
                  ? 'justify-end'
                  : 'justify-start'
              }`}
            >
              <div className="w-full max-w-[95%] md:max-w-[90%]">

                {/* Message bubble */}
                <div
                  className={`rounded-2xl px-5 py-4 ${
                    message.role === 'user'
                      ? 'ml-auto max-w-[90%] rounded-br-sm bg-blue-600 text-white'
                      : message.error
                      ? 'rounded-bl-sm border border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200'
                      : 'rounded-bl-sm bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100'
                  }`}
                >
                  <p className="mb-2 text-xs font-bold opacity-70">
                    {message.role === 'user'
                      ? 'You'
                      : '✨ ShopWise AI'}
                  </p>

                  <div className="whitespace-pre-wrap text-sm leading-7">
                    {message.content}
                  </div>
                </div>

                {/* Actual product cards */}
                {message.role === 'assistant' &&
                  message.products?.length > 0 && (
                    <div className="mt-5">

                      <h2 className="mb-2 text-lg font-extrabold text-gray-900 dark:text-white md:text-xl">
                        🛍️ ShopWise AI found these products
                      </h2>

                      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                        Explore these products and add your favourites to your cart.
                      </p>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                        {message.products.map((product) => (
                          <article
                            key={product.id}
                            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900"
                          >

                            {/* Product image */}
                            <div className="relative bg-gray-100 dark:bg-gray-800">
                              <img
                                src={
                                  product.image ||
                                  'https://placehold.co/500x400?text=ShopWise+Product'
                                }
                                alt={product.name}
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src =
                                    'https://placehold.co/500x400?text=ShopWise+Product';
                                }}
                                className="h-48 w-full object-cover"
                              />

                              <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700 shadow">
                                {product.category || 'ShopWise'}
                              </span>
                            </div>

                            {/* Product details */}
                            <div className="space-y-3 p-4">

                              <div>
                                <h3 className="line-clamp-2 min-h-12 text-base font-bold text-gray-900 dark:text-white">
                                  {product.name}
                                </h3>

                                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-gray-500 dark:text-gray-400">
                                  {product.description ||
                                    'Quality product from ShopWise.'}
                                </p>
                              </div>

                              {/* Price and stock */}
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xl font-extrabold text-blue-700 dark:text-blue-400">
                                  {formatPrice(product.price)}
                                </span>

                                <span
                                  className={`text-xs font-semibold ${
                                    Number(product.stock) > 0
                                      ? 'text-green-600'
                                      : 'text-red-600'
                                  }`}
                                >
                                  {Number(product.stock) > 0
                                    ? `${product.stock} in stock`
                                    : 'Out of stock'}
                                </span>
                              </div>

                              {/* Add to cart */}
                              <button
                                type="button"
                                onClick={() => handleAddToCart(product)}
                                disabled={Number(product.stock) <= 0}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                              >
                                🛒 Add to Cart
                              </button>

                            </div>
                          </article>
                        ))}

                      </div>
                    </div>
                  )}

              </div>
            </div>
          ))}

          {/* Loading animation */}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-gray-100 px-5 py-4 dark:bg-gray-800">

                <p className="mb-3 text-xs font-bold text-gray-500">
                  ✨ ShopWise AI
                </p>

                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:300ms]" />

                  <span className="ml-2 text-sm text-gray-500">
                    Finding products for you...
                  </span>
                </div>

              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </section>

        {/* Suggested prompts */}
        {messages.length === 1 && (
          <section className="border-t border-gray-100 px-5 py-5 dark:border-gray-800 md:px-8">

            <h2 className="mb-3 text-sm font-bold text-gray-700 dark:text-gray-300">
              Try asking ShopWise AI:
            </h2>

            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSuggestion(prompt)}
                  className="rounded-full border border-gray-200 px-4 py-2 text-left text-xs text-gray-600 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  {prompt}
                </button>
              ))}
            </div>

          </section>
        )}

        {/* Input form */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-gray-200 p-4 dark:border-gray-800 md:p-6"
        >

          <div className="flex items-end gap-2 rounded-xl border border-gray-300 bg-gray-50 p-2 focus-within:border-blue-500 dark:border-gray-700 dark:bg-gray-800 md:gap-3">

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What would you like to shop for?"
              rows={2}
              disabled={loading}
              maxLength={2000}
              className="max-h-32 min-h-[48px] flex-1 resize-y bg-transparent px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50 dark:text-white"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 md:px-6"
            >
              {loading ? 'Sending...' : 'Send ↑'}
            </button>

          </div>

          <p className="mt-3 text-center text-xs text-gray-400">
            ShopWise AI uses your store catalogue to make recommendations.
            Always check product details before purchasing.
          </p>

        </form>

      </div>
    </main>
  );
};

export default AIRecommendations;
