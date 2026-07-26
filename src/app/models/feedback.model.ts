export type ReviewStatus = 'unresolved' | 'priority' | 'responded';

export interface Review {
  id: string;
  productName: string;
  productImage: string;
  customerName: string;
  rating: number;
  text: string;
  orderNumber: number;
  daysAgo: number;
  date: string;
  status: ReviewStatus;
  adminResponse?: string;
  respondedAt?: string;
}
