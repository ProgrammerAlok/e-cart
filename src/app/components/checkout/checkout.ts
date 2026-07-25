import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';
import { Address } from '../../models/address.model';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-checkout',
  imports: [FormsModule, RouterLink],
  templateUrl: './checkout.html',
})
export class Checkout implements OnInit {
  cart = inject(CartService);
  private orderService = inject(OrderService);
  private paymentService = inject(PaymentService);
  private router = inject(Router);
  private toast = inject(ToastService);

  paymentMethod = signal<'CREDIT_CARD' | 'UPI'>('CREDIT_CARD');
  cardNumber = signal('');
  cardExpiry = signal('');
  cardCvv = signal('');
  loading = signal(false);
  step = signal<'review' | 'success' | 'error'>('review');
  errorMessage = signal('');
  orderResult = signal<any>(null);
  paymentResult = signal<any>(null);
  address = signal<Address | null>(null);

  get orderTotal(): number {
    return this.cart.totalPrice();
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('shippingAddress');
    if (saved) {
      this.address.set(JSON.parse(saved));
    }
  }

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '').substring(0, 16);
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.cardNumber.set(value);
    input.value = value;
  }

  formatExpiry(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '').substring(0, 4);
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    this.cardExpiry.set(value);
    input.value = value;
  }

  canPlaceOrder(): boolean {
    if (this.cart.cartItems().length === 0) return false;
    if (this.paymentMethod() === 'CREDIT_CARD') {
      return this.cardNumber().replace(/\s/g, '').length === 16
        && this.cardExpiry().length === 5
        && this.cardCvv().length >= 3;
    }
    return true;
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
          localStorage.removeItem('shippingAddress');
          this.loading.set(false);
          this.step.set('success');
          this.toast.show('Order placed successfully');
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
