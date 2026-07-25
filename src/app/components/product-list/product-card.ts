import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink],
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
  isAdmin = input(false);

  edit = output<Product>();
  delete = output<number>();
  toggleActive = output<number>();

  private cartService = inject(CartService);
  private toast = inject(ToastService);

  addedToCart = signal(false);

  addToCart(): void {
    this.cartService.addToCart(this.product());
    this.addedToCart.set(true);
    this.toast.show(`${this.product().name} added to cart`);

    setTimeout(() => this.addedToCart.set(false), 2500);
  }
}
