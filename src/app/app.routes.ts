import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { customerGuard } from './guards/customer.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register').then((m) => m.Register),
    canActivate: [guestGuard],
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./components/product-list/product-list').then((m) => m.ProductList),
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/cart/cart').then((m) => m.Cart),
    canActivate: [customerGuard],
  },
  {
    path: 'address',
    loadComponent: () => import('./components/address/address').then((m) => m.AddressForm),
    canActivate: [customerGuard],
  },
  {
    path: 'checkout',
    loadComponent: () => import('./components/checkout/checkout').then((m) => m.Checkout),
    canActivate: [customerGuard],
  },
  {
    path: 'orders',
    loadComponent: () => import('./components/orders/orders').then((m) => m.Orders),
    canActivate: [customerGuard],
  },
  {
    path: 'profile',
    loadComponent: () => import('./components/profile/profile').then((m) => m.Profile),
    canActivate: [customerGuard],
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./components/admin/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      { path: '', redirectTo: 'products', pathMatch: 'full' },
      {
        path: 'products',
        loadComponent: () =>
          import('./components/admin/dashboard/dashboard').then((m) => m.AdminDashboard),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./components/admin/category-management/category-management').then(
            (m) => m.CategoryManagement,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./components/admin/order-management/order-management').then(
            (m) => m.OrderManagement,
          ),
      },
      {
        path: 'orders/:id',
        loadComponent: () =>
          import('./components/admin/order-detail/order-detail').then((m) => m.OrderDetail),
      },
      {
        path: 'feedback',
        loadComponent: () =>
          import('./components/admin/feedback-management/feedback-management').then(
            (m) => m.FeedbackManagement,
          ),
      },
      {
        path: 'bulk-upload',
        loadComponent: () =>
          import('./components/admin/bulk-upload/bulk-upload').then((m) => m.BulkUpload),
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./components/admin/customer-management/customer-management').then(
            (m) => m.CustomerManagement,
          ),
      },
      {
        path: 'customers/:id',
        loadComponent: () =>
          import('./components/admin/customer-detail/customer-detail').then(
            (m) => m.CustomerDetail,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '/products' },
];
