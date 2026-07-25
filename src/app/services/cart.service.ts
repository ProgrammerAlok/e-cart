import { Injectable, signal, computed } from '@angular/core';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly items = signal<CartItem[]>(this.loadCart());

  cartItems = this.items.asReadonly();
  totalItems = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  totalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );

  addToCart(product: Product): void {
    const current = this.items();
    const existing = current.find((item) => item.product.productId === product.productId);

    if (existing) {
      this.items.set(
        current.map((item) =>
          item.product.productId === product.productId ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      this.items.set([...current, { product, quantity: 1 }]);
    }
    this.saveCart();
  }

  removeFromCart(productId: string): void {
    this.items.set(this.items().filter((item) => item.product.productId !== productId));
    this.saveCart();
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    this.items.set(
      this.items().map((item) =>
        item.product.productId === productId ? { ...item, quantity } : item
      )
    );
    this.saveCart();
  }

  clearCart(): void {
    this.items.set([]);
    localStorage.removeItem('cart');
  }

  private saveCart(): void {
    localStorage.setItem('cart', JSON.stringify(this.items()));
  }

  private loadCart(): CartItem[] {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  }
}
