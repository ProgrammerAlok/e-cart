import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { Customer, CustomerListParams, CustomerListResponse } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  // TODO: Replace with actual API URL when backend is ready
  // private readonly apiUrl = 'http://localhost:8080/api/customers';

  // TODO: Remove when real API is connected
  private customers: Customer[] = [
    {
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      name: 'John Customer',
      country: 'USA',
      state: 'California',
      city: 'San Francisco',
      address1: '123 Market Street',
      address2: 'Apt 4B',
      zipcode: '94105',
      phoneNumber: '+1-415-555-0123',
      email: 'customer@example.com',
      createdAt: '2026-01-15T10:30:00.000Z',
      updatedAt: '2026-07-20T14:22:00.000Z',
    },
    {
      id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      name: 'Jane Smith',
      country: 'USA',
      state: 'New York',
      city: 'New York',
      address1: '456 Broadway',
      address2: '',
      zipcode: '10001',
      phoneNumber: '+1-212-555-0456',
      email: 'jane.smith@example.com',
      createdAt: '2026-02-20T08:15:00.000Z',
      updatedAt: '2026-07-18T11:05:00.000Z',
    },
    {
      id: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
      name: 'Bob Johnson',
      country: 'Canada',
      state: 'Ontario',
      city: 'Toronto',
      address1: '789 Queen St W',
      address2: 'Suite 200',
      zipcode: 'M5V 2A6',
      phoneNumber: '+1-416-555-0789',
      email: 'bob.johnson@example.com',
      createdAt: '2026-03-10T16:45:00.000Z',
      updatedAt: '2026-07-22T09:30:00.000Z',
    },
    {
      id: 'c3d4e5f6-a7b8-9012-cdef-123456789012',
      name: 'Alice Williams',
      country: 'UK',
      state: 'England',
      city: 'London',
      address1: '10 Downing Street',
      address2: 'Flat 3',
      zipcode: 'SW1A 2AA',
      phoneNumber: '+44-20-7946-0958',
      email: 'alice.williams@example.com',
      createdAt: '2026-04-05T12:00:00.000Z',
      updatedAt: '2026-07-25T16:15:00.000Z',
    },
    {
      id: 'd4e5f6a7-b8c9-0123-defa-234567890123',
      name: 'Charlie Brown',
      country: 'USA',
      state: 'Texas',
      city: 'Austin',
      address1: '321 Congress Ave',
      address2: '',
      zipcode: '78701',
      phoneNumber: '+1-512-555-0321',
      email: 'charlie.brown@example.com',
      createdAt: '2026-05-18T09:30:00.000Z',
      updatedAt: '2026-07-24T13:45:00.000Z',
    },
    {
      id: 'e5f6a7b8-c9d0-1234-efab-345678901234',
      name: 'Diana Prince',
      country: 'USA',
      state: 'Washington',
      city: 'Seattle',
      address1: '555 Pike Street',
      address2: 'Floor 12',
      zipcode: '98101',
      phoneNumber: '+1-206-555-0555',
      email: 'diana.prince@example.com',
      createdAt: '2026-06-01T14:20:00.000Z',
      updatedAt: '2026-07-26T08:10:00.000Z',
    },
    {
      id: 'f6a7b8c9-d0e1-2345-fabc-456789012345',
      name: 'Edward Norton',
      country: 'USA',
      state: 'Illinois',
      city: 'Chicago',
      address1: '233 S Wacker Dr',
      address2: '',
      zipcode: '60606',
      phoneNumber: '+1-312-555-0233',
      email: 'edward.norton@example.com',
      createdAt: '2026-06-15T11:10:00.000Z',
      updatedAt: '2026-07-21T17:00:00.000Z',
    },
    {
      id: 'a7b8c9d0-e1f2-3456-abcd-567890123456',
      name: 'Fiona Apple',
      country: 'USA',
      state: 'California',
      city: 'Los Angeles',
      address1: '777 Sunset Blvd',
      address2: 'Penthouse A',
      zipcode: '90028',
      phoneNumber: '+1-323-555-0777',
      email: 'fiona.apple@example.com',
      createdAt: '2026-07-01T08:00:00.000Z',
      updatedAt: '2026-07-26T10:30:00.000Z',
    },
  ];

  // TODO: Replace with this.http.get<CustomerListResponse>(`${this.apiUrl}`, { params }) when backend is ready
  getCustomers(params: CustomerListParams): Observable<CustomerListResponse> {
    let filtered = [...this.customers];

    if (params.searchText) {
      const search = params.searchText.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.email.toLowerCase().includes(search) ||
          c.city.toLowerCase().includes(search) ||
          c.phoneNumber.includes(search)
      );
    }

    if (params.sort) {
      const [field, direction] = params.sort.split(',');
      const dir = direction === 'desc' ? -1 : 1;
      filtered.sort((a, b) => {
        const aVal = (a as unknown as Record<string, unknown>)[field] ?? '';
        const bVal = (b as unknown as Record<string, unknown>)[field] ?? '';
        return String(aVal).localeCompare(String(bVal)) * dir;
      });
    }

    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const start = page * size;
    const content = filtered.slice(start, start + size);

    const response: CustomerListResponse = {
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

  // TODO: Replace with this.http.get<Customer>(`${this.apiUrl}/${id}`) when backend is ready
  getCustomerById(id: string): Observable<Customer> {
    const customer = this.customers.find((c) => c.id === id);
    if (!customer) {
      return throwError(() => ({ error: { message: 'Customer not found' } }));
    }
    return of({ ...customer }).pipe(delay(300));
  }
}
