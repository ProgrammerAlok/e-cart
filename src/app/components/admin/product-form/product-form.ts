import { Component, inject, input, output, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { Product } from '../../../models/product.model';

@Component({
  selector: 'app-product-form',
  imports: [FormsModule],
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit {
  product = input<Product | null>(null);
  saved = output<void>();
  cancelled = output<void>();

  private productService = inject(ProductService);

  name = signal('');
  description = signal('');
  price = signal(0);
  imageUrl = signal('');
  category = signal('');
  active = signal(true);

  loading = signal(false);
  error = signal('');

  get isEditing(): boolean {
    return this.product() !== null;
  }

  ngOnInit(): void {
    const p = this.product();
    if (p) {
      this.name.set(p.name);
      this.description.set(p.description);
      this.price.set(p.price);
      this.imageUrl.set(p.imageUrl);
      this.category.set(p.category);
      this.active.set(p.active);
    }
  }

  onSubmit(): void {
    this.loading.set(true);
    this.error.set('');

    const productData: Product = {
      id: this.product()?.id || 0,
      name: this.name(),
      description: this.description(),
      price: this.price(),
      imageUrl: this.imageUrl(),
      category: this.category(),
      active: this.active(),
    };

    const request = this.isEditing
      ? this.productService.update(this.product()!.id, productData)
      : this.productService.create(productData);

    request.subscribe({
      next: () => {
        this.loading.set(false);
        this.saved.emit();
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Failed to save product');
      },
    });
  }
}
