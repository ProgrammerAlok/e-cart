import { Component, inject, OnInit, signal } from '@angular/core';
import { ProductService } from '../../../services/product.service';
import { Product } from '../../../models/product.model';
import { ProductCard } from '../../product-list/product-card';
import { ProductForm } from '../product-form/product-form';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-admin-dashboard',
  imports: [ProductCard, ProductForm, ConfirmDialog],
  templateUrl: './dashboard.html',
})
export class AdminDashboard implements OnInit {
  private productService = inject(ProductService);

  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal('');
  showForm = signal(false);
  editingProduct = signal<Product | null>(null);

  showDeleteConfirm = signal(false);
  pendingDeleteId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load products');
        this.loading.set(false);
      },
    });
  }

  openAddForm(): void {
    this.editingProduct.set(null);
    this.showForm.set(true);
  }

  openEditForm(product: Product): void {
    this.editingProduct.set(product);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingProduct.set(null);
  }

  onFormSaved(): void {
    this.closeForm();
    this.loadProducts();
  }

  onDelete(id: string): void {
    this.pendingDeleteId.set(id);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    const id = this.pendingDeleteId();
    if (!id) return;
    this.showDeleteConfirm.set(false);
    this.productService.delete(id).subscribe({
      next: () => {
        this.pendingDeleteId.set(null);
        this.loadProducts();
      },
      error: (err) => {
        this.pendingDeleteId.set(null);
        this.error.set(err.error?.message || 'Failed to delete product');
      },
    });
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.pendingDeleteId.set(null);
  }

  onToggleActive(id: string): void {
    this.productService.toggleActive(id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to update product');
      },
    });
  }
}
