import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../services/category.service';
import { Category, CreateCategoryRequest } from '../../../models/category.model';

@Component({
  selector: 'app-category-management',
  imports: [FormsModule],
  templateUrl: './category-management.html',
})
export class CategoryManagement implements OnInit {
  private categoryService = inject(CategoryService);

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

    const obs = wasEditing
      ? this.categoryService.update(this.editingCategory()!.id, request)
      : this.categoryService.create(request);

    obs.subscribe({
      next: () => {
        this.formLoading.set(false);
        this.showForm.set(false);
        this.editingCategory.set(null);
        this.success.set(wasEditing ? 'Category updated successfully' : 'Category created successfully');
        this.loadCategories();
        setTimeout(() => this.success.set(''), 3000);
      },
      error: (err) => {
        this.formLoading.set(false);
        this.formError.set(err.error?.message || 'Failed to save category');
      },
    });
  }

  onDelete(category: Category): void {
    if (confirm(`Are you sure you want to delete "${category.categoryName}"?`)) {
      this.categoryService.delete(category.id).subscribe({
        next: () => {
          this.success.set('Category deleted successfully');
          this.loadCategories();
          setTimeout(() => this.success.set(''), 3000);
        },
        error: (err) => {
          this.error.set(err.error?.message || 'Failed to delete category');
        },
      });
    }
  }
}
