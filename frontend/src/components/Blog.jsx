
import React from 'react';

const blogPosts = [
  {
    id: 1,
    category: 'Shopping Tips',
    date: 'November 20, 2026',
    title: 'How to Shop Smarter and Get More Value for Your Money',
    excerpt:
      'A good shopping experience starts with knowing what you need. Learn how to compare products, check quality and make better buying decisions.',
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900',
    readTime: '5 min read',
  },
  {
    id: 2,
    category: 'Technology',
    date: 'November 18, 2026',
    title: 'What to Look for Before Buying Your Next Gadget',
    excerpt:
      'From battery life to performance, here are some important things to consider before spending money on a new electronic device.',
    image:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900',
    readTime: '4 min read',
  },
  {
    id: 3,
    category: 'Fashion',
    date: 'November 15, 2026',
    title: 'Simple Ways to Build a Wardrobe You Actually Love',
    excerpt:
      'You do not need a huge wardrobe to look good. Discover practical ways to choose versatile clothing and put outfits together.',
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900',
    readTime: '6 min read',
  },
  {
    id: 4,
    category: 'Lifestyle',
    date: 'November 12, 2026',
    title: 'Making Online Shopping Easier and More Convenient',
    excerpt:
      'Online shopping can save time and effort. Find out how to browse confidently, organize your orders and enjoy a smoother experience.',
    image:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900',
    readTime: '3 min read',
  },
  {
    id: 5,
    category: 'Shopping Tips',
    date: 'November 8, 2026',
    title: 'Five Things to Check Before Placing an Order',
    excerpt:
      'A few quick checks can help you avoid common shopping mistakes. Here is what to review before completing your purchase.',
    image:
      'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=900',
    readTime: '4 min read',
  },
  {
    id: 6,
    category: 'Technology',
    date: 'November 5, 2026',
    title: 'Why Product Reviews Matter When Shopping Online',
    excerpt:
      'Customer reviews can help you understand what to expect from a product. Learn how to read them carefully before making a decision.',
    image:
      'https://images.unsplash.com/photo-1556742111-a301076d9d18?w=900',
    readTime: '5 min read',
  },
];

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedPost, setSelectedPost] = React.useState(null);

  const categories = [
    'All',
    'Shopping Tips',
    'Technology',
    'Fashion',
    'Lifestyle',
  ];

  const filteredPosts = blogPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      post.category === selectedCategory;

    const matchesSearch =
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-gray-900 px-6 py-20 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-300">
          The ShopWise Journal
        </p>

        <h1 className="mb-5 text-4xl font-bold md:text-5xl">
          ShopWise Blog
        </h1>

        <p className="mx-auto max-w-2xl text-gray-300">
          Shopping tips, product guides, fashion ideas and useful insights
          to help you make smarter everyday choices.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 md:max-w-xs"
          />
        </div>

        {selectedPost ? (
          <article className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow-sm">
            <button
              onClick={() => setSelectedPost(null)}
              className="mb-6 font-medium text-blue-600 hover:underline"
            >
              ← Back to all articles
            </button>

            <img
              src={selectedPost.image}
              alt={selectedPost.title}
              className="mb-8 h-72 w-full rounded-xl object-cover"
            />

            <p className="mb-3 text-sm font-semibold text-blue-600">
              {selectedPost.category} · {selectedPost.date}
            </p>

            <h2 className="mb-5 text-3xl font-bold text-gray-900">
              {selectedPost.title}
            </h2>

            <p className="mb-6 leading-8 text-gray-600">
              {selectedPost.excerpt}
            </p>

            <p className="leading-8 text-gray-700">
              Shopping should be simple, convenient and enjoyable. Before
              making a purchase, take time to understand what you need,
              compare your options and consider the value each product
              offers. Check product details carefully and use customer
              feedback as an additional guide. With a little preparation,
              you can make more confident shopping decisions.
            </p>
          </article>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Latest Articles
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Discover ideas and tips from ShopWise.
                </p>
              </div>

              <span className="text-sm text-gray-500">
                {filteredPosts.length} articles
              </span>
            </div>

            {filteredPosts.length === 0 ? (
              <div className="rounded-xl bg-white py-16 text-center">
                <h3 className="text-xl font-semibold text-gray-800">
                  No articles found
                </h3>
                <p className="mt-2 text-gray-500">
                  Try another search or category.
                </p>
              </div>
            ) : (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <img
                      src={post.image}
                      alt={post.title}
                      className="h-52 w-full object-cover"
                      loading="lazy"
                    />

                    <div className="p-6">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                          {post.category}
                        </span>

                        <span className="text-xs text-gray-400">
                          {post.readTime}
                        </span>
                      </div>

                      <p className="mb-3 text-xs text-gray-400">
                        {post.date}
                      </p>

                      <h3 className="mb-3 text-xl font-bold text-gray-900">
                        {post.title}
                      </h3>

                      <p className="mb-5 text-sm leading-6 text-gray-600">
                        {post.excerpt}
                      </p>

                      <button
                        onClick={() => {
                          setSelectedPost(post);
                          window.scrollTo({
                            top: 0,
                            behavior: 'smooth',
                          });
                        }}
                        className="font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Read Article →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default Blog;
