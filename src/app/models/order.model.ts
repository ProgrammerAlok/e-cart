export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface PaymentRequest {
  orderId: number;
  amount: number;
  paymentMethod: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  message: string;
}

export type AdminOrderStatus = 'CONFIRMED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';

export interface AdminOrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  subTotal: number;
}

export interface AdminOrder {
  orderId: string;
  customerId: string;
  customerName: string;
  totalAmount: number;
  shippingAddress: string;
  orderDate: string;
  arrivingDate: string;
  cancelledDate: string;
  cancellationReason: string;
  orderStatus: AdminOrderStatus;
  items: AdminOrderItem[];
}

export interface AdminOrderListResponse {
  totalPages: number;
  totalElements: number;
  size: number;
  content: AdminOrder[];
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  first: boolean;
  last: boolean;
  numberOfElements: number;
  pageable: {
    offset: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
    unpaged: boolean;
    paged: boolean;
    pageSize: number;
    pageNumber: number;
  };
  empty: boolean;
}

export interface AdminOrderListParams {
  page?: number;
  size?: number;
  sort?: string;
  status?: AdminOrderStatus;
  searchText?: string;
}
