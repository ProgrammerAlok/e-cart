import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Order, AdminOrder, AdminOrderListResponse, AdminOrderListParams, AdminOrderStatus } from '../models/order.model';
import { CartItem } from '../models/cart-item.model';
import { DUMMY_ORDERS } from '../data/dummy-data';

const DUMMY_ADMIN_ORDERS: AdminOrder[] = [
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa1',
    customerId: 'cust-001',
    customerName: 'John Customer',
    totalAmount: 299.98,
    shippingAddress: '123 Main St, Springfield, IL 62701',
    orderDate: '2026-07-20T10:30:00',
    arrivingDate: '2026-07-26T14:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'CONFIRMED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660001', productName: 'Wireless Bluetooth Headphones', price: 149.99, quantity: 2, subTotal: 299.98 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa2',
    customerId: 'cust-002',
    customerName: 'Alice Johnson',
    totalAmount: 89.99,
    shippingAddress: '456 Oak Ave, Portland, OR 97201',
    orderDate: '2026-07-19T08:15:00',
    arrivingDate: '2026-07-25T10:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'IN_TRANSIT',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660003', productName: 'Running Shoes Pro', price: 89.99, quantity: 1, subTotal: 89.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa3',
    customerId: 'cust-003',
    customerName: 'Bob Smith',
    totalAmount: 449.97,
    shippingAddress: '789 Pine Rd, Austin, TX 73301',
    orderDate: '2026-07-18T14:45:00',
    arrivingDate: '2026-07-24T16:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'DELIVERED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660007', productName: 'Smart Watch Ultra', price: 199.99, quantity: 1, subTotal: 199.99 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660004', productName: 'Organic Cotton T-Shirt', price: 29.99, quantity: 3, subTotal: 89.97 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660005', productName: 'Stainless Steel Water Bottle', price: 24.99, quantity: 6, subTotal: 149.94 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa4',
    customerId: 'cust-004',
    customerName: 'Carol White',
    totalAmount: 129.99,
    shippingAddress: '321 Elm St, Denver, CO 80201',
    orderDate: '2026-07-21T11:00:00',
    arrivingDate: '',
    cancelledDate: '2026-07-22T09:30:00',
    cancellationReason: 'Found a better price elsewhere',
    orderStatus: 'CANCELLED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660002', productName: 'Mechanical Keyboard', price: 129.99, quantity: 1, subTotal: 129.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa5',
    customerId: 'cust-005',
    customerName: 'David Lee',
    totalAmount: 119.98,
    shippingAddress: '654 Maple Dr, Seattle, WA 98101',
    orderDate: '2026-07-22T16:20:00',
    arrivingDate: '2026-07-28T12:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'CONFIRMED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660006', productName: 'Laptop Backpack', price: 59.99, quantity: 2, subTotal: 119.98 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    customerId: 'cust-006',
    customerName: 'Emma Davis',
    totalAmount: 249.98,
    shippingAddress: '987 Cedar Ln, Miami, FL 33101',
    orderDate: '2026-07-17T09:00:00',
    arrivingDate: '2026-07-23T15:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'IN_TRANSIT',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660009', productName: 'Portable Bluetooth Speaker', price: 49.99, quantity: 2, subTotal: 99.98 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660001', productName: 'Wireless Bluetooth Headphones', price: 149.99, quantity: 1, subTotal: 149.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa7',
    customerId: 'cust-007',
    customerName: 'Frank Miller',
    totalAmount: 39.99,
    shippingAddress: '147 Birch St, Chicago, IL 60601',
    orderDate: '2026-07-16T13:10:00',
    arrivingDate: '2026-07-22T11:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'DELIVERED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660010', productName: 'Yoga Mat Premium', price: 39.99, quantity: 1, subTotal: 39.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa8',
    customerId: 'cust-008',
    customerName: 'Grace Wilson',
    totalAmount: 209.98,
    shippingAddress: '258 Walnut Ave, Boston, MA 02101',
    orderDate: '2026-07-23T07:45:00',
    arrivingDate: '2026-07-29T10:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'CONFIRMED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660008', productName: 'Denim Jacket Classic', price: 79.99, quantity: 1, subTotal: 79.99 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660003', productName: 'Running Shoes Pro', price: 89.99, quantity: 1, subTotal: 89.99 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660005', productName: 'Stainless Steel Water Bottle', price: 24.99, quantity: 1, subTotal: 24.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afa9',
    customerId: 'cust-009',
    customerName: 'Henry Brown',
    totalAmount: 179.98,
    shippingAddress: '369 Spruce Ct, Nashville, TN 37201',
    orderDate: '2026-07-15T10:00:00',
    arrivingDate: '2026-07-21T14:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'DELIVERED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660007', productName: 'Smart Watch Ultra', price: 199.99, quantity: 1, subTotal: 199.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afb0',
    customerId: 'cust-010',
    customerName: 'Irene Garcia',
    totalAmount: 54.98,
    shippingAddress: '741 Willow Blvd, Phoenix, AZ 85001',
    orderDate: '2026-07-24T15:30:00',
    arrivingDate: '',
    cancelledDate: '2026-07-25T08:00:00',
    cancellationReason: 'Changed my mind',
    orderStatus: 'CANCELLED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660009', productName: 'Portable Bluetooth Speaker', price: 49.99, quantity: 1, subTotal: 49.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afb1',
    customerId: 'cust-011',
    customerName: 'Jack Taylor',
    totalAmount: 329.97,
    shippingAddress: '852 Aspen Way, San Diego, CA 92101',
    orderDate: '2026-07-25T12:00:00',
    arrivingDate: '',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'CONFIRMED',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660001', productName: 'Wireless Bluetooth Headphones', price: 149.99, quantity: 1, subTotal: 149.99 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660002', productName: 'Mechanical Keyboard', price: 129.99, quantity: 1, subTotal: 129.99 },
    ],
  },
  {
    orderId: '3fa85f64-5717-4562-b3fc-2c963f66afb2',
    customerId: 'cust-012',
    customerName: 'Karen Martinez',
    totalAmount: 169.98,
    shippingAddress: '963 Poplar St, Las Vegas, NV 89101',
    orderDate: '2026-07-14T08:20:00',
    arrivingDate: '2026-07-20T13:00:00',
    cancelledDate: '',
    cancellationReason: '',
    orderStatus: 'IN_TRANSIT',
    items: [
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660008', productName: 'Denim Jacket Classic', price: 79.99, quantity: 1, subTotal: 79.99 },
      { productId: '3fa85f64-5717-4562-b3fc-2c963f660010', productName: 'Yoga Mat Premium', price: 39.99, quantity: 1, subTotal: 39.99 },
    ],
  },
];

@Injectable({ providedIn: 'root' })
export class OrderService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/orders';

  // TODO: Remove when real API is connected
  private orders: Order[] = [...DUMMY_ORDERS];

  // TODO: Remove when real API is connected
  private adminOrders: AdminOrder[] = [...DUMMY_ADMIN_ORDERS];

  constructor() {}

  // TODO: Replace with this.http.post<Order>(this.apiUrl, { items: orderItems }) when backend is ready
  placeOrder(items: CartItem[]): Observable<Order> {
    const orderItems = items.map((item) => ({
      productId: item.product.productId,
      productName: item.product.productName,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const newOrder: Order = {
      id: Math.max(1000, ...this.orders.map((o) => o.id)) + 1,
      userId: 1,
      items: orderItems,
      totalAmount: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    this.orders = [...this.orders, newOrder];
    return of(newOrder).pipe(delay(600));
  }

  // TODO: Replace with this.http.get<Order[]>(`${this.apiUrl}/my`) when backend is ready
  getMyOrders(): Observable<Order[]> {
    return of(this.orders).pipe(delay(400));
  }

  // TODO: Replace with this.http.get<Order>(`${this.apiUrl}/${id}`) when backend is ready
  getOrderById(id: number): Observable<Order> {
    const order = this.orders.find((o) => o.id === id);
    if (!order) {
      return throwError(() => new Error('Order not found'));
    }
    return of(order).pipe(delay(200));
  }

  // TODO: Replace with this.http.get<Order[]>(this.apiUrl) when backend is ready
  getAllOrders(): Observable<Order[]> {
    return of(this.orders).pipe(delay(400));
  }

  // TODO: Replace with this.http.get<AdminOrderListResponse>(`${this.apiUrl}/admin`, { params }) when backend is ready
  getAdminOrders(params: AdminOrderListParams): Observable<AdminOrderListResponse> {
    let filtered = [...this.adminOrders];

    if (params.status) {
      filtered = filtered.filter((o) => o.orderStatus === params.status);
    }

    if (params.searchText) {
      const term = params.searchText.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.customerName.toLowerCase().includes(term) ||
          o.orderId.toLowerCase().includes(term) ||
          o.shippingAddress.toLowerCase().includes(term)
      );
    }

    const sortParam = params.sort || 'orderDate,desc';
    const [field, direction] = sortParam.split(',');
    filtered.sort((a, b) => {
      const aVal = (a as unknown as Record<string, unknown>)[field] ?? '';
      const bVal = (b as unknown as Record<string, unknown>)[field] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return direction === 'desc' ? -cmp : cmp;
    });

    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const start = page * size;
    const content = filtered.slice(start, start + size);

    const response: AdminOrderListResponse = {
      totalPages: Math.ceil(filtered.length / size),
      totalElements: filtered.length,
      size,
      content,
      number: page,
      sort: { empty: !params.sort, sorted: !!params.sort, unsorted: !params.sort },
      first: page === 0,
      last: start + size >= filtered.length,
      numberOfElements: content.length,
      pageable: {
        offset: start,
        sort: { empty: !params.sort, sorted: !!params.sort, unsorted: !params.sort },
        unpaged: false,
        paged: true,
        pageSize: size,
        pageNumber: page,
      },
      empty: content.length === 0,
    };

    return of(response).pipe(delay(400));
  }

  // TODO: Replace with this.http.get<AdminOrder[]>(`${this.apiUrl}/my`) when backend is ready
  getCustomerOrders(): Observable<AdminOrder[]> {
    const customerOrders = this.adminOrders.filter((o) => o.customerId === 'cust-001');
    return of(customerOrders).pipe(delay(400));
  }

  // TODO: Replace with this.http.get<AdminOrder>(`${this.apiUrl}/admin/${id}`) when backend is ready
  getAdminOrderById(id: string): Observable<AdminOrder> {
    const order = this.adminOrders.find((o) => o.orderId === id);
    if (!order) {
      return throwError(() => ({ error: { message: 'Order not found' } }));
    }
    return of(order).pipe(delay(300));
  }

  // TODO: Replace with this.http.patch<AdminOrder>(`${this.apiUrl}/admin/${id}/status`, { status }) when backend is ready
  updateOrderStatus(id: string, status: AdminOrderStatus, cancellationReason?: string): Observable<AdminOrder> {
    const index = this.adminOrders.findIndex((o) => o.orderId === id);
    if (index === -1) {
      return throwError(() => ({ error: { message: 'Order not found' } }));
    }
    const updated: AdminOrder = {
      ...this.adminOrders[index],
      orderStatus: status,
      ...(status === 'DELIVERED' ? { arrivingDate: new Date().toISOString() } : {}),
      ...(status === 'CANCELLED'
        ? { cancelledDate: new Date().toISOString(), cancellationReason: cancellationReason || '' }
        : {}),
    };
    this.adminOrders = this.adminOrders.map((o) => (o.orderId === id ? updated : o));
    return of(updated).pipe(delay(400));
  }
}
