import User from '../models/User';
import Category from '../models/Category';
import Product from '../models/Product';
import Coupon from '../models/Coupon';
import Review from '../models/Review';
import { categories, products, coupons } from './data';

interface SeedOptions {
  clear?: boolean;
}

export async function runSeed({ clear = false }: SeedOptions = {}) {
  if (clear) {
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
    ]);
  } else {
    const existing = await Product.countDocuments();
    if (existing > 0) {
      console.log(`Database already has ${existing} products — skipping seed.`);
      return { skipped: true, productCount: existing };
    }
  }

  console.log('Creating demo users...');
  let customer = await User.findOne({ email: 'sarah@example.com' });
  if (!customer) {
    await User.create({
      name: 'Admin User',
      email: 'admin@luxeco.com',
      password: 'admin123',
      role: 'admin',
    });
    customer = await User.create({
      name: 'Sarah Mitchell',
      email: 'sarah@example.com',
      password: 'demo123',
      role: 'customer',
      phone: '+1 (555) 123-4567',
      addresses: [
        {
          label: 'Home',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          state: 'OR',
          zipCode: '97201',
          country: 'United States',
          isDefault: true,
        },
      ],
    });
  }

  console.log(`Creating ${categories.length} categories...`);
  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const existing = await Category.findOne({ slug: cat.slug });
    if (existing) {
      categoryMap[cat.slug] = existing._id.toString();
    } else {
      const created = await Category.create(cat);
      categoryMap[cat.slug] = created._id.toString();
    }
  }

  console.log(`Creating ${products.length} products...`);
  const createdProducts = [];
  for (const prod of products) {
    const { categorySlug, ...productData } = prod;
    const existing = await Product.findOne({ slug: prod.slug });
    if (existing) {
      await Product.updateOne(
        { slug: prod.slug },
        { $set: { ...productData, category: categoryMap[categorySlug] } }
      );
      createdProducts.push(existing);
      continue;
    }
    const product = await Product.create({
      ...productData,
      category: categoryMap[categorySlug],
    });
    createdProducts.push(product);
  }

  console.log('Creating coupons...');
  for (const coupon of coupons) {
    await Coupon.updateOne({ code: coupon.code }, coupon, { upsert: true });
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0 && customer) {
    console.log('Creating sample reviews...');
    const reviewData = [
      { productIdx: 0, rating: 5, title: 'Incredibly soft', comment: 'Best sweater I own. The merino wool is so soft and keeps me warm without overheating.' },
      { productIdx: 1, rating: 5, title: 'Worth every penny', comment: 'The leather quality is exceptional. Perfect weekend travel companion.' },
      { productIdx: 2, rating: 4, title: 'Great boots', comment: 'Beautiful craftsmanship. Took a few wears to break in but now they are my go-to.' },
      { productIdx: 5, rating: 5, title: 'Luxurious gift', comment: 'Bought as a gift and got one for myself. The cashmere is divine.' },
      { productIdx: 10, rating: 5, title: 'Stunning ring', comment: 'The signet ring has a beautiful weight and finish. Gets compliments daily.' },
    ];
    for (const r of reviewData) {
      if (createdProducts[r.productIdx]) {
        await Review.create({
          product: createdProducts[r.productIdx]._id,
          user: customer._id,
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          isVerified: true,
        });
      }
    }
  }

  console.log(`✅ Seeded ${categories.length} categories and ${createdProducts.length} products`);
  return { skipped: false, productCount: createdProducts.length, categoryCount: categories.length };
}
