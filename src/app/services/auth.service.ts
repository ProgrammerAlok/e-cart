import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, delay, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthRequest, AuthResponse, RegisterRequest, User, CustomerProfile } from '../models/user.model';
import { DUMMY_USERS } from '../data/dummy-data';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // TODO: Replace with actual API URLs when backend is ready
  // private readonly customerApiUrl = 'http://localhost:8080/api/auth/customer/login';
  // private readonly adminApiUrl = 'http://localhost:8080/api/auth/admin/login';
  // private readonly registerApiUrl = 'http://localhost:8080/api/auth/register';

  private readonly currentUser = signal<User | null>(this.loadUser());
  private readonly token = signal<string | null>(this.loadToken());

  user = this.currentUser.asReadonly();
  isLoggedIn = computed(() => !!this.token());
  isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');
  isCustomer = computed(() => this.currentUser()?.role === 'CUSTOMER');

  // TODO: Remove when real API is connected
  private users = [...DUMMY_USERS];

  // TODO: Replace with real API calls when backend is ready
  private customerProfile: CustomerProfile = {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    name: 'John Customer',
    country: 'USA',
    state: 'California',
    city: 'San Francisco',
    address1: '123 Market Street',
    address2: 'Apt 4B',
    zipCode: '94105',
    phoneNumber: '+1-415-555-0123',
    email: 'customer@example.com',
    createdAt: '2026-07-26T07:35:40.733Z',
    updatedAt: '2026-07-26T07:35:40.733Z',
  };

  constructor(private router: Router) {}

  // TODO: Replace with this.http.post<AuthResponse>(`${this.customerApiUrl}`, credentials) when backend is ready
  loginCustomer(credentials: AuthRequest): Observable<AuthResponse> {
    const user = this.users.find(
      (u) => u.email === credentials.email && u.role === 'CUSTOMER'
    );
    if (!user || credentials.password !== 'password123') {
      return throwError(() => ({ error: { message: 'Invalid email or password' } })).pipe(
        delay(400)
      );
    }

    const response: AuthResponse = {
      token: `dummy-jwt-token-${user.id}-${Date.now()}`,
      user,
    };

    return of(response).pipe(
      delay(500),
      tap((res) => this.setSession(res))
    );
  }

  // TODO: Replace with this.http.post<AuthResponse>(`${this.adminApiUrl}`, credentials) when backend is ready
  loginAdmin(credentials: AuthRequest): Observable<AuthResponse> {
    const user = this.users.find(
      (u) => u.email === credentials.email && u.role === 'ADMIN'
    );
    if (!user || credentials.password !== 'password123') {
      return throwError(() => ({ error: { message: 'Invalid admin credentials' } })).pipe(
        delay(400)
      );
    }

    const response: AuthResponse = {
      token: `dummy-jwt-token-${user.id}-${Date.now()}`,
      user,
    };

    return of(response).pipe(
      delay(500),
      tap((res) => this.setSession(res))
    );
  }

  // TODO: Replace with this.http.post<AuthResponse>(`${this.registerApiUrl}`, data) when backend is ready
  register(data: RegisterRequest): Observable<AuthResponse> {
    const exists = this.users.find((u) => u.email === data.email);
    if (exists) {
      return throwError(() => ({ error: { message: 'Email already registered' } })).pipe(
        delay(400)
      );
    }

    const newUser: User = {
      id: Math.max(0, ...this.users.map((u) => u.id)) + 1,
      name: data.name,
      email: data.email,
      role: 'CUSTOMER',
    };
    this.users = [...this.users, newUser];

    const response: AuthResponse = {
      token: `dummy-jwt-token-${newUser.id}-${Date.now()}`,
      user: newUser,
    };

    return of(response).pipe(
      delay(500),
      tap((res) => this.setSession(res))
    );
  }

  // TODO: Replace with this.http.put<User>(`${this.apiUrl}/profile`, data) when backend is ready
  updateProfile(data: { name: string; email: string }): Observable<User> {
    const current = this.currentUser();
    if (!current) {
      return throwError(() => ({ error: { message: 'Not logged in' } }));
    }

    const updated: User = { ...current, name: data.name, email: data.email };
    this.users = this.users.map((u) => (u.id === current.id ? updated : u));
    this.currentUser.set(updated);
    localStorage.setItem('user', JSON.stringify(updated));

    return of(updated).pipe(delay(400));
  }

  // TODO: Replace with this.http.get<CustomerProfile>(`${this.apiUrl}/profile`) when backend is ready
  getCustomerProfile(): Observable<CustomerProfile> {
    return of({ ...this.customerProfile }).pipe(delay(400));
  }

  // TODO: Replace with this.http.put<CustomerProfile>(`${this.apiUrl}/profile`, data) when backend is ready
  updateCustomerProfile(data: CustomerProfile): Observable<CustomerProfile> {
    this.customerProfile = { ...data, updatedAt: new Date().toISOString() };
    return of({ ...this.customerProfile }).pipe(delay(400));
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.token.set(null);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.token();
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    this.token.set(res.token);
    this.currentUser.set(res.user);

    if (res.user.role === 'ADMIN') {
      this.router.navigate(['/admin/products']);
    } else {
      this.router.navigate(['/products']);
    }
  }

  private loadUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  private loadToken(): string | null {
    return localStorage.getItem('token');
  }
}
