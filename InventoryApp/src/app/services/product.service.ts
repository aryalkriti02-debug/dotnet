import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/inventory.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:5122/api/products';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl, { headers: this.authService.getAuthHeaders() });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`, { headers: this.authService.getAuthHeaders() });
  }

  createProduct(formData: FormData): Observable<Product> {
    // When uploading files via FormData, we must let the browser set the boundary header.
    // So we only set Authorization header.
    const headers = this.authService.getAuthHeaders();
    return this.http.post<Product>(this.apiUrl, formData, { headers });
  }

  updateProduct(id: number, formData: FormData): Observable<Product> {
    const headers = this.authService.getAuthHeaders();
    return this.http.put<Product>(`${this.apiUrl}/${id}`, formData, { headers });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.authService.getAuthHeaders() });
  }
}
