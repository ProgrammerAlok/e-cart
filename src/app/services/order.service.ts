import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Order } from '../models/order.model';
import { CartItem } from '../models/cart-item.model';
import { DUMMY_ORDERS } from '../data/dummy-data';

@Injectable({ providedIn: 'root' })
export class OrderService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/orders';

  // TODO: Remove when real API is connected
  private orders: Order[] = [...DUMMY_ORDERS];

  constructor() {}

  // TODO: Replace with this.http.post<Order>(this.apiUrl, { items: orderItems }) when backend is ready
  placeOrder(items: CartItem[]): Observable<Order> {
    const orderItems = items.map((item) => ({
      productId: item.product.productId,
      productName: item.product.productName,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const newOrder: Order = {
      id: Math.max(1000, ...this.orders.map((o) => o.id)) + 1,
      userId: 1,
      items: orderItems,
      totalAmount: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    this.orders = [...this.orders, newOrder];
    return of(newOrder).pipe(delay(600));
  }

  // TODO: Replace with this.http.get<Order[]>(`${this.apiUrl}/my`) when backend is ready
  getMyOrders(): Observable<Order[]> {
    return of(this.orders).pipe(delay(400));
  }

  // TODO: Replace with this.http.get<Order>(`${this.apiUrl}/${id}`) when backend is ready
  getOrderById(id: number): Observable<Order> {
    const order = this.orders.find((o) => o.id === id);
    if (!order) {
      return throwError(() => new Error('Order not found'));
    }
    return of(order).pipe(delay(200));
  }

  // TODO: Replace with this.http.get<Order[]>(this.apiUrl) when backend is ready
  getAllOrders(): Observable<Order[]> {
    return of(this.orders).pipe(delay(400));
  }
}
