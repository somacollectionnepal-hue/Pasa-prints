
import { Product, Order, Review } from './types';

const MOCK_REVIEWS_1: Review[] = [
  { id: 'rev-1', userName: 'Alex J.', rating: 5, comment: 'Best quality tee I have ever ordered. The print area is perfect.', date: '2024-03-10' },
  { id: 'rev-2', userName: 'Sarah K.', rating: 4, comment: 'Very soft, though the navy is a bit darker than pictured.', date: '2024-04-05' }
];

const MOCK_REVIEWS_2: Review[] = [
  { id: 'rev-3', userName: 'Mike D.', rating: 5, comment: 'Super cozy. The fleece lining is top notch!', date: '2024-05-01' }
];

export const SIZES = ['S', 'M', 'L', 'XL', '2XL'];

export const PRODUCTS: Product[] = [
  {
    id: 't-shirt-premium',
    name: 'Premium Cotton T-Shirt',
    category: 'Apparel',
    price: 24.99,
    baseImage: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800',
    description: 'Ultra-soft, heavyweight cotton tee with a modern fit. Our signature product designed for maximum comfort and durability during daily wear.',
    colors: ['White', 'Black', 'Navy', 'Grey'],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    reviews: MOCK_REVIEWS_1,
    printArea: { width: 35, height: 45, top: 15, left: 32.5 },
    isActive: true,
    isOutOfStock: false
  },
  {
    id: 'hoodie-cozy',
    name: 'Cozy Fleece Hoodie',
    category: 'Apparel',
    price: 49.99,
    baseImage: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800',
    description: 'Perfect for layering. Features a front pouch pocket and warm fleece lining. Preshrunk to maintain its shape after washing.',
    colors: ['Black', 'Royal Blue', 'Dark Green'],
    sizes: ['M', 'L', 'XL', '2XL'],
    reviews: MOCK_REVIEWS_2,
    printArea: { width: 30, height: 35, top: 25, left: 35 },
    isActive: true,
    isOutOfStock: true
  },
  {
    id: 'mug-ceramic',
    name: 'Standard Ceramic Mug (11oz)',
    category: 'Home',
    price: 15.99,
    baseImage: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&q=80&w=800',
    description: 'Dishwasher and microwave safe. High-quality ceramic with a glossy finish that makes colors pop. Great for gifts.',
    colors: ['White'],
    sizes: ['One Size'],
    reviews: [],
    printArea: { width: 20, height: 25, top: 35, left: 10 },
    isActive: true,
    isOutOfStock: false
  },
  {
    id: 'tote-canvas',
    name: 'Eco Canvas Tote Bag',
    category: 'Accessories',
    price: 19.99,
    baseImage: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
    description: 'Durable and spacious canvas construction. Perfect for groceries, books, or daily essentials. Eco-friendly material.',
    colors: ['Natural', 'Black'],
    sizes: ['Standard'],
    reviews: [],
    printArea: { width: 40, height: 40, top: 25, left: 30 },
    isActive: true,
    isOutOfStock: false
  }
];

export const DESIGN_STYLES = [
  { id: 'minimalist', name: 'Minimalist', icon: 'fa-feather', prompt: 'Clean, minimalist, vector style, white background, simple lines' },
  { id: 'cyberpunk', name: 'Cyberpunk', icon: 'fa-bolt', prompt: 'Neon, futuristic, detailed, vibrant purple and blue, high contrast' },
  { id: 'sticker', name: 'Sticker Art', icon: 'fa-note-sticky', prompt: 'Sticker style, bold outlines, die-cut look, playful, pop art' },
  { id: 'watercolor', name: 'Watercolor', icon: 'fa-paint-brush', prompt: 'Soft watercolor painting, artistic, textured, gentle bleeds' },
  { id: 'vintage', name: 'Vintage 90s', icon: 'fa-clock', prompt: 'Retro 90s style, slightly distressed, washed out colors, aesthetic' }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-77291',
    date: '2024-05-12',
    customerEmail: 'customer@example.com',
    customerName: 'Demo Customer',
    items: [
      {
        cartId: 'item-1',
        product: PRODUCTS[0],
        selectedColor: 'White',
        selectedSize: 'L',
        quantity: 1,
        design: {
          id: 'design-1',
          imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400',
          scale: 0.8,
          position: { x: 50, y: 45 },
          dpiStatus: 'Excellent',
          type: 'AI'
        }
      }
    ],
    total: 30.98,
    status: 'Delivered',
    paymentStatus: 'Paid',
    trackingNumber: 'TRACK-11223344',
    isApproved: true,
    history: [{ status: 'Delivered', timestamp: '2024-05-15 10:00:00' }],
    notifications: []
  }
];
