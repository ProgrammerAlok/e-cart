import { Component, inject, input, output, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { Product, CreateProductRequest } from '../../../models/product.model';
import { Category } from '../../../models/category.model';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, NgClass, ConfirmDialog],
  templateUrl: './product-form.html',
})
export class ProductForm implements OnInit {
  product = input<Product | null>(null);
  saved = output<void>();
  cancelled = output<void>();

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  categories = signal<Category[]>([]);
  loading = signal(false);
  error = signal('');

  showSaveConfirm = signal(false);
  pendingRequest = signal<CreateProductRequest | null>(null);

  form = this.fb.nonNullable.group({
    productName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    quantityAvailable: [0, [Validators.required, Validators.min(0)]],
    categoryId: ['', Validators.required],
    imageUrl: ['', Validators.required],
    productStatus: ['ACTIVE' as 'ACTIVE' | 'INACTIVE'],
  });

  get isEditing(): boolean {
    return this.product() !== null;
  }

  ngOnInit(): void {
    this.loadCategories();
    const p = this.product();
    if (p) {
      this.form.patchValue({
        productName: p.productName,
        description: p.description,
        price: p.price,
        quantityAvailable: p.quantityAvailable,
        categoryId: p.categoryId,
        imageUrl: p.imageUrl,
        productStatus: p.productStatus,
      });
    }
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const request: CreateProductRequest = this.form.getRawValue();

    if (this.isEditing) {
      this.pendingRequest.set(request);
      this.showSaveConfirm.set(true);
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.productService.create(request).subscribe({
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

  confirmSave(): void {
    const request = this.pendingRequest();
    if (!request) return;
    this.showSaveConfirm.set(false);
    this.loading.set(true);
    this.error.set('');
    this.productService.update(this.product()!.productId, request).subscribe({
      next: () => {
        this.loading.set(false);
        this.pendingRequest.set(null);
        this.saved.emit();
      },
      error: (err) => {
        this.loading.set(false);
        this.pendingRequest.set(null);
        this.error.set(err.error?.message || 'Failed to save product');
      },
    });
  }

  cancelSave(): void {
    this.showSaveConfirm.set(false);
    this.pendingRequest.set(null);
  }
}
