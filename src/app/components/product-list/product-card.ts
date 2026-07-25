import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEdit3, LucideTrash2, LucideEyeOff, LucideEye, LucideCheck, LucideShoppingCart } from '@lucide/angular';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, LucideEdit3, LucideTrash2, LucideEyeOff, LucideEye, LucideCheck, LucideShoppingCart],
  templateUrl: './product-card.html',
})
export class ProductCard {
  product = input.required<Product>();
  isAdmin = input(false);

  edit = output<Product>();
  delete = output<string>();
  toggleActive = output<string>();

  private cartService = inject(CartService);
  private toast = inject(ToastService);

  addedToCart = signal(false);

  addToCart(): void {
    this.cartService.addToCart(this.product());
    this.addedToCart.set(true);
    this.toast.show(`${this.product().productName} added to cart`);

    setTimeout(() => this.addedToCart.set(false), 2500);
  }
}
