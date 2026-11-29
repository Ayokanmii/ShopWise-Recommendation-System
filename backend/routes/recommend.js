
const express = require('express');
const axios = require('axios');
const { Pool } = require('pg');

const router = express.Router();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'shopwise',
  port: Number(process.env.DB_PORT) || 5432,
});

function getBudget(prompt) {
  const match = prompt.match(
    /(?:under|below|less than|within|budget(?: of)?|of)\s*\$?\s*(\d+(?:\.\d{1,2})?)/i
  );

  return match ? Number(match[1]) : null;
}

function getCategory(prompt) {
  const value = prompt.toLowerCase();

  if (/jean|clothes|clothing|shirt|t-shirt|fashion|dress|sneaker|shoe|trouser|jacket|bag|sunglasses/.test(value)) {
    return 'Fashion';
  }

  if (/laptop|computer|phone|smartphone|headphone|speaker|keyboard|mouse|watch|electronic/.test(value)) {
    return 'Electronics';
  }

  if (/bottle|fitness|yoga|exercise|gym/.test(value)) {
    return 'Lifestyle';
  }

  if (/lamp|mug|pillow|plant|storage|home|decor/.test(value)) {
    return 'Home';
  }

  if (/backpack|wallet|travel|duffel|accessor/.test(value)) {
    return 'Accessories';
  }

  return null;
}

function findRelevantProducts(products, prompt) {
  const budget = getBudget(prompt);
  const category = getCategory(prompt);

  let matches = products.filter((product) => Number(product.stock) > 0);

  if (category) {
    const categoryMatches = matches.filter(
      (product) =>
        String(product.category || '').toLowerCase() ===
        category.toLowerCase()
    );

    if (categoryMatches.length > 0) {
      matches = categoryMatches;
    }
  }

  if (budget !== null) {
    const affordable = matches.filter(
      (product) => Number(product.price) <= budget
    );

    if (affordable.length > 0) {
      matches = affordable;
    }
  }

  const promptWords = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2);

  matches.sort((a, b) => {
    const score = (product) => {
      const text = [
        product.name,
        product.description,
        product.category,
      ].join(' ').toLowerCase();

      return promptWords.reduce(
        (total, word) => total + (text.includes(word) ? 1 : 0),
        0
      );
    };

    return score(b) - score(a);
  });

  return matches.slice(0, 6);
}

router.post('/recommend', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({
      error: 'Please enter what you are shopping for.',
    });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({
      error: 'AI service is not configured.',
    });
  }

  try {
    // Retrieve real products from ShopWise
    const result = await pool.query(`
      SELECT id, name, description, price, category, image, stock
      FROM products
      WHERE stock > 0
      ORDER BY id DESC
    `);

    const allProducts = result.rows;

    // Find products relevant to the customer's request
    const recommendedProducts = findRelevantProducts(
      allProducts,
      prompt.trim()
    );

    const messages = [
      {
        role: 'system',
        content: `
You are ShopWise AI, a friendly and intelligent online shopping assistant.

Your job is to help customers find products in the ShopWise store.

IMPORTANT INSTRUCTIONS:

- Understand natural shopping language.
- "Jeans of $30" means the customer wants jeans with a budget of $30.
- "Shoes below $50" means recommend shoes costing less than $50.
- Recommend only products in the supplied catalogue.
- Never invent product names, prices, stock or product IDs.
- Respect the customer's budget.
- If the exact product is unavailable, explain that honestly and suggest the closest available alternatives.
- Do not describe a T-shirt as jeans or a different product as the requested item.
- Explain briefly why each alternative might be useful.
- Be conversational and helpful.
- Do not claim that you have added anything to the cart.
- Do not repeat product IDs unnecessarily. The website displays the product cards separately.

Available ShopWise products:
${JSON.stringify(recommendedProducts)}
        `,
      },
      {
        role: 'user',
        content: prompt.trim(),
      },
    ];

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'meta-llama/llama-3.1-8b-instruct',
        messages,
        temperature: 0.3,
        max_tokens: 600,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 60000,
      }
    );

    const recommendation =
      response.data.choices?.[0]?.message?.content ||
      'I could not generate a recommendation. Please try again.';

    return res.json({
      recommendation,
      products: recommendedProducts,
    });
  } catch (error) {
    console.error(
      'ShopWise AI error:',
      error.response?.data || error.message
    );

    return res.status(500).json({
      error: 'ShopWise AI could not process your request. Please try again.',
    });
  }
});

module.exports = router;
