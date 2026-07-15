import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockTransaction, StockReportItem, TransactionHistory } from '../models/inventory.models';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class StockService {
  private apiUrl = 'http://localhost:5122/api/stock';

  constructor(private http: HttpClient, private authService: AuthService) {}

  logTransaction(transaction: StockTransaction): Observable<any> {
    return this.http.post(`${this.apiUrl}/transaction`, transaction, { headers: this.authService.getAuthHeaders() });
  }

  getStockReport(): Observable<StockReportItem[]> {
    return this.http.get<StockReportItem[]>(`${this.apiUrl}/report`, { headers: this.authService.getAuthHeaders() });
  }

  getAllTransactions(): Observable<TransactionHistory[]> {
    return this.http.get<TransactionHistory[]>(`${this.apiUrl}/transactions`, { headers: this.authService.getAuthHeaders() });
  }

  getProductTransactions(productId: number): Observable<TransactionHistory[]> {
    return this.http.get<TransactionHistory[]>(`${this.apiUrl}/transactions/${productId}`, { headers: this.authService.getAuthHeaders() });
  }
}
