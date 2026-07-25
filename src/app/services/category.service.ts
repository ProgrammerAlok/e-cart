import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Category, CreateCategoryRequest } from '../models/category.model';

const DUMMY_CATEGORIES: Category[] = [
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa1', categoryName: 'Electronics', description: 'Gadgets, devices, and electronic accessories' },
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa2', categoryName: 'Clothing', description: 'Apparel, footwear, and fashion accessories' },
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa3', categoryName: 'Accessories', description: 'Bags, bottles, and everyday carry items' },
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa4', categoryName: 'Fitness', description: 'Sports gear, yoga mats, and workout equipment' },
  { id: '3fa85f64-5717-4562-b3fc-2c963f66afa5', categoryName: 'Footwear', description: 'Shoes, sneakers, and sandals' },
];

@Injectable({ providedIn: 'root' })
export class CategoryService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/categories';

  // TODO: Remove when real API is connected
  private categories: Category[] = [...DUMMY_CATEGORIES];

  // TODO: Replace with this.http.get<Category[]>(this.apiUrl) when backend is ready
  getAll(): Observable<Category[]> {
    return of(this.categories).pipe(delay(300));
  }

  // TODO: Replace with this.http.get<Category>(`${this.apiUrl}/${id}`) when backend is ready
  getById(id: string): Observable<Category> {
    const category = this.categories.find((c) => c.id === id);
    if (!category) {
      return throwError(() => new Error('Category not found'));
    }
    return of(category).pipe(delay(200));
  }

  // TODO: Replace with this.http.post<Category>(this.apiUrl, request) when backend is ready
  create(request: CreateCategoryRequest): Observable<Category> {
    const newCategory: Category = {
      id: crypto.randomUUID(),
      ...request,
    };
    this.categories = [...this.categories, newCategory];
    return of(newCategory).pipe(delay(400));
  }

  // TODO: Replace with this.http.put<Category>(`${this.apiUrl}/${id}`, request) when backend is ready
  update(id: string, request: CreateCategoryRequest): Observable<Category> {
    const updated: Category = { id, ...request };
    this.categories = this.categories.map((c) => (c.id === id ? updated : c));
    return of(updated).pipe(delay(400));
  }

  // TODO: Replace with this.http.delete<void>(`${this.apiUrl}/${id}`) when backend is ready
  delete(id: string): Observable<void> {
    this.categories = this.categories.filter((c) => c.id !== id);
    return of(undefined).pipe(delay(300));
  }
}
