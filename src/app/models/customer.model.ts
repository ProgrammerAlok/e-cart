export interface Customer {
  id: string;
  name: string;
  country: string;
  state: string;
  city: string;
  address1: string;
  address2: string;
  zipcode: string;
  phoneNumber: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerListParams {
  page?: number;
  size?: number;
  sort?: string;
  searchText?: string;
}

export interface CustomerListResponse {
  totalPages: number;
  totalElements: number;
  size: number;
  content: Customer[];
  number: number;
  sort: { empty: boolean; sorted: boolean; unsorted: boolean };
  first: boolean;
  last: boolean;
  numberOfElements: number;
  pageable: {
    offset: number;
    sort: { empty: boolean; sorted: boolean; unsorted: boolean };
    unpaged: boolean;
    paged: boolean;
    pageSize: number;
    pageNumber: number;
  };
  empty: boolean;
}
