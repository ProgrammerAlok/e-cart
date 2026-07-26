import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { CategoryService } from '../../../services/category.service';
import { Category, CreateCategoryRequest } from '../../../models/category.model';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-category-management',
  imports: [FormsModule, ConfirmDialog, MatTableModule],
  templateUrl: './category-management.html',
})
export class CategoryManagement implements OnInit {
  private categoryService = inject(CategoryService);

  dataSource = new MatTableDataSource<Category>([]);
  displayedColumns = ['name', 'description', 'actions'];

  categories = signal<Category[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');

  showForm = signal(false);
  editingCategory = signal<Category | null>(null);

  formName = signal('');
  formDescription = signal('');
  formLoading = signal(false);
  formError = signal('');

  showDeleteConfirm = signal(false);
  pendingDeleteCategory = signal<Category | null>(null);

  showEditConfirm = signal(false);
  pendingEditRequest = signal<CreateCategoryRequest | null>(null);

  get isEditing(): boolean {
    return this.editingCategory() !== null;
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.error.set('');
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.dataSource.data = data;
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to load categories');
        this.loading.set(false);
      },
    });
  }

  openAddForm(): void {
    this.editingCategory.set(null);
    this.formName.set('');
    this.formDescription.set('');
    this.formError.set('');
    this.showForm.set(true);
  }

  openEditForm(category: Category): void {
    this.editingCategory.set(category);
    this.formName.set(category.categoryName);
    this.formDescription.set(category.description);
    this.formError.set('');
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingCategory.set(null);
    this.formError.set('');
  }

  onSubmit(): void {
    this.formLoading.set(true);
    this.formError.set('');
    const wasEditing = this.isEditing;

    const request: CreateCategoryRequest = {
      categoryName: this.formName(),
      description: this.formDescription(),
    };

    if (wasEditing) {
      this.pendingEditRequest.set(request);
      this.showEditConfirm.set(true);
      this.formLoading.set(false);
      return;
    }

    this.categoryService.create(request).subscribe({
      next: () => {
        this.formLoading.set(false);
        this.showForm.set(false);
        this.editingCategory.set(null);
        this.success.set('Category created successfully');
        this.loadCategories();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.formLoading.set(false);
        this.formError.set(err.error?.message || 'Failed to save category');
      },
    });
  }

  confirmEdit(): void {
    const request = this.pendingEditRequest();
    if (!request) return;
    this.showEditConfirm.set(false);
    this.formLoading.set(true);
    this.categoryService.update(this.editingCategory()!.id, request).subscribe({
      next: () => {
        this.formLoading.set(false);
        this.showForm.set(false);
        this.editingCategory.set(null);
        this.pendingEditRequest.set(null);
        this.success.set('Category updated successfully');
        this.loadCategories();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.formLoading.set(false);
        this.pendingEditRequest.set(null);
        this.formError.set(err.error?.message || 'Failed to save category');
      },
    });
  }

  cancelEdit(): void {
    this.showEditConfirm.set(false);
    this.pendingEditRequest.set(null);
  }

  onDelete(category: Category): void {
    this.pendingDeleteCategory.set(category);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    const category = this.pendingDeleteCategory();
    if (!category) return;
    this.showDeleteConfirm.set(false);
    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.pendingDeleteCategory.set(null);
        this.success.set('Category deleted successfully');
        this.loadCategories();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.pendingDeleteCategory.set(null);
        this.error.set(err.error?.message || 'Failed to delete category');
      },
    });
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.pendingDeleteCategory.set(null);
  }
}
