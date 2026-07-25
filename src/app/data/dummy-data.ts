import { Product } from '../models/product.model';
import { User } from '../models/user.model';
import { Order } from '../models/order.model';

export const DUMMY_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Wireless Bluetooth Headphones',
    description:
      'Premium noise-cancelling over-ear headphones with 30-hour battery life and crystal-clear audio.',
    price: 149.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    category: 'Electronics',
    active: true,
  },
  {
    id: 2,
    name: 'Mechanical Keyboard',
    description:
      'RGB backlit mechanical keyboard with Cherry MX Blue switches and aluminum frame.',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=400',
    category: 'Electronics',
    active: true,
  },
  {
    id: 3,
    name: 'Running Shoes Pro',
    description:
      'Lightweight breathable running shoes with responsive cushioning for long-distance comfort.',
    price: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    category: 'Footwear',
    active: true,
  },
  {
    id: 4,
    name: 'Organic Cotton T-Shirt',
    description:
      'Soft and sustainable organic cotton t-shirt available in multiple colors.',
    price: 29.99,
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    category: 'Clothing',
    active: true,
  },
  {
    id: 5,
    name: 'Stainless Steel Water Bottle',
    description:
      'Double-walled vacuum insulated bottle keeps drinks cold for 24 hours or hot for 12 hours.',
    price: 24.99,
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
    category: 'Accessories',
    active: true,
  },
  {
    id: 6,
    name: 'Laptop Backpack',
    description:
      'Water-resistant backpack with padded laptop compartment and USB charging port.',
    price: 59.99,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    category: 'Accessories',
    active: true,
  },
  {
    id: 7,
    name: 'Smart Watch Ultra',
    description:
      'Feature-packed smartwatch with GPS, heart rate monitor, and 7-day battery life.',
    price: 199.99,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    category: 'Electronics',
    active: true,
  },
  {
    id: 8,
    name: 'Denim Jacket Classic',
    description:
      'Timeless denim jacket with a modern fit. Perfect for layering in any season.',
    price: 79.99,
    imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400',
    category: 'Clothing',
    active: true,
  },
  {
    id: 9,
    name: 'Portable Bluetooth Speaker',
    description:
      'Compact waterproof speaker with 360-degree sound and 12-hour playtime.',
    price: 49.99,
    imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
    category: 'Electronics',
    active: false,
  },
  {
    id: 10,
    name: 'Yoga Mat Premium',
    description:
      'Non-slip eco-friendly yoga mat with alignment guides and carrying strap.',
    price: 39.99,
    imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
    category: 'Fitness',
    active: true,
  },
];

export const DUMMY_USERS: User[] = [
  { id: 1, name: 'John Customer', email: 'customer@example.com', role: 'CUSTOMER' },
  { id: 2, name: 'Jane Admin', email: 'admin@example.com', role: 'ADMIN' },
];

export const DUMMY_ORDERS: Order[] = [
  {
    id: 1001,
    userId: 1,
    items: [
      { productId: 1, productName: 'Wireless Bluetooth Headphones', price: 149.99, quantity: 1 },
      { productId: 5, productName: 'Stainless Steel Water Bottle', price: 24.99, quantity: 2 },
    ],
    totalAmount: 199.97,
    status: 'DELIVERED',
    createdAt: '2026-07-10T14:30:00Z',
  },
  {
    id: 1002,
    userId: 1,
    items: [
      { productId: 3, productName: 'Running Shoes Pro', price: 89.99, quantity: 1 },
    ],
    totalAmount: 89.99,
    status: 'SHIPPED',
    createdAt: '2026-07-18T09:15:00Z',
  },
  {
    id: 1003,
    userId: 1,
    items: [
      { productId: 7, productName: 'Smart Watch Ultra', price: 199.99, quantity: 1 },
      { productId: 4, productName: 'Organic Cotton T-Shirt', price: 29.99, quantity: 3 },
    ],
    totalAmount: 289.96,
    status: 'PENDING',
    createdAt: '2026-07-24T16:45:00Z',
  },
];
