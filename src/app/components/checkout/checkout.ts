import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, RouterLink],
  templateUrl: './checkout.html',
})
export class Checkout {
  cart = inject(CartService);
  private orderService = inject(OrderService);
  private paymentService = inject(PaymentService);
  private router = inject(Router);

  paymentMethod = signal('CREDIT_CARD');
  loading = signal(false);
  step = signal<'review' | 'payment' | 'success' | 'error'>('review');
  errorMessage = signal('');
  orderResult = signal<any>(null);
  paymentResult = signal<any>(null);

  get orderTotal(): number {
    return this.cart.totalPrice();
  }

  placeOrderAndPay(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.orderService.placeOrder(this.cart.cartItems()).subscribe({
      next: (order) => {
        this.orderResult.set(order);
        this.processPayment(order.id, order.totalAmount);
      },
      error: (err) => {
        this.loading.set(false);
        this.step.set('error');
        this.errorMessage.set(err.error?.message || 'Failed to place order');
      },
    });
  }

  private processPayment(orderId: number, amount: number): void {
    this.paymentService
      .processPayment({ orderId, amount, paymentMethod: this.paymentMethod() })
      .subscribe({
        next: (result) => {
          this.paymentResult.set(result);
          this.cart.clearCart();
          this.loading.set(false);
          this.step.set('success');
        },
        error: (err) => {
          this.loading.set(false);
          this.step.set('error');
          this.errorMessage.set(err.error?.message || 'Payment failed');
        },
      });
  }

  goToProducts(): void {
    this.router.navigate(['/products']);
  }
}
