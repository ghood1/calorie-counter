/**
 * Open Food Facts API integration
 * Prioritises UK products (countries_tags=en:united-kingdom)
 * Docs: https://openfoodfacts.github.io/openfoodfacts-server/api/
 */

const BASE = 'https://world.openfoodfacts.org';
const SEARCH = `${BASE}/cgi/search.pl`;
const USER_AGENT = 'CalorieCounterApp/1.0 (contact@example.com)';

// ── Parsing ───────────────────────────────────────────────

const parseServingGrams = (servingStr) => {
  if (!servingStr) return 100;
  const match = servingStr.match(/(\d+(?:\.\d+)?)\s*g/i);
  return match ? parseFloat(match[1]) : 100;
};

export const parseProduct = (product) => {
  const n = product.nutriments || {};
  const cal = n['energy-kcal_100g'] ?? n['energy_100g'] / 4.184;
  return {
    id: product._id || product.code || String(Math.random()),
    barcode: product.code || null,
    name: product.product_name_en || product.product_name || 'Unknown product',
    brand: product.brands || '',
    imageUrl: product.image_front_small_url || product.image_url || null,
    servingSize: product.serving_size || '100 g',
    servingGrams: parseServingGrams(product.serving_size),
    // per 100 g
    caloriesPer100g: Math.round(cal || 0),
    proteinPer100g: +(n['proteins_100g'] || 0).toFixed(1),
    carbsPer100g: +(n['carbohydrates_100g'] || 0).toFixed(1),
    sugarsPer100g: +(n['sugars_100g'] || 0).toFixed(1),
    fatPer100g: +(n['fat_100g'] || 0).toFixed(1),
    saturatesPer100g: +(n['saturated-fat_100g'] || 0).toFixed(1),
    fiberPer100g: +(n['fiber_100g'] || 0).toFixed(1),
    saltPer100g: +(n['salt_100g'] || 0).toFixed(2),
  };
};

// ── Nutrient calculation for a given serving (grams) ──────
export const nutrientsForGrams = (food, grams) => {
  const f = grams / 100;
  return {
    calories: Math.round(food.caloriesPer100g * f),
    protein: +((food.proteinPer100g * f).toFixed(1)),
    carbs: +((food.carbsPer100g * f).toFixed(1)),
    fat: +((food.fatPer100g * f).toFixed(1)),
    fiber: +((food.fiberPer100g * f).toFixed(1)),
    sugars: +((food.sugarsPer100g * f).toFixed(1)),
    saturates: +((food.saturatesPer100g * f).toFixed(1)),
    salt: +((food.saltPer100g * f).toFixed(2)),
  };
};

// ── Barcode lookup ────────────────────────────────────────
export const getProductByBarcode = async (barcode) => {
  try {
    const fields =
      'product_name,product_name_en,nutriments,serving_size,brands,image_front_small_url,image_url,code';
    const res = await fetch(`${BASE}/api/v2/product/${barcode}?fields=${fields}`, {
      headers: { 'User-Agent': USER_AGENT },
    });
    const data = await res.json();
    if (data.status === 1 && data.product) {
      return { success: true, food: parseProduct(data.product) };
    }
    return { success: false, error: 'Product not found in database' };
  } catch {
    return { success: false, error: 'Network error – check your connection' };
  }
};

// ── Text search (UK-first) ────────────────────────────────
export const searchFoods = async (query, page = 1) => {
  try {
    const params = new URLSearchParams({
      search_terms: query,
      search_simple: '1',
      action: 'process',
      json: '1',
      page_size: '20',
      page: String(page),
      countries_tags: 'en:united-kingdom',
      sort_by: 'popularity_key',
      fields:
        'product_name,product_name_en,nutriments,serving_size,brands,image_front_small_url,code',
    });

    const res = await fetch(`${SEARCH}?${params}`, {
      headers: { 'User-Agent': USER_AGENT },
    });
    const data = await res.json();

    const foods = (data.products || [])
      .filter((p) => p.nutriments?.['energy-kcal_100g'] > 0)
      .map(parseProduct);

    return { success: true, foods, total: data.count || 0, page };
  } catch {
    return { success: false, foods: [], error: 'Network error – check your connection' };
  }
};
