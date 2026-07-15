import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { StockService } from '../../services/stock.service';
import { StockReportItem, TransactionHistory } from '../../models/inventory.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  totalProductsCount = 0;
  totalStockQuantity = 0;
  outOfStockCount = 0;
  totalMrpValue = 0;
  
  recentTransactions: TransactionHistory[] = [];
  lowStockItems: StockReportItem[] = [];
  isLoading = true;

  constructor(
    private productService: ProductService,
    private stockService: StockService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.isLoading = true;
    
    // Fetch stock report to calculate stats
    this.stockService.getStockReport().subscribe({
      next: (report) => {
        try {
          const reportArray = Array.isArray(report) ? report : [];
          this.totalProductsCount = reportArray.length;
          
          let qty = 0;
          let oos = 0;
          let val = 0;
          const lowStock: StockReportItem[] = [];

          reportArray.forEach(item => {
            if (item) {
              const netStockValue = item.netStock || 0;
              const mrpValue = item.mrp || 0;
              qty += netStockValue;
              val += netStockValue * mrpValue;
              
              if (netStockValue === 0) {
                oos++;
              } else if (netStockValue > 0 && netStockValue < 10) {
                lowStock.push(item);
              }
            }
          });

          this.totalStockQuantity = qty;
          this.outOfStockCount = oos;
          this.totalMrpValue = val;
          this.lowStockItems = lowStock.slice(0, 5); // Limit to top 5 low stock items
        } catch (e) {
          console.error('Error in Dashboard stock report subscription next:', e);
        } finally {
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Error loading dashboard stock report:', err);
        this.isLoading = false;
      }
    });

    // Fetch recent transactions
    this.stockService.getAllTransactions().subscribe({
      next: (txs) => {
        try {
          const txsArray = Array.isArray(txs) ? txs : [];
          this.recentTransactions = txsArray.slice(0, 5); // Show last 5
        } catch (e) {
          console.error('Error in Dashboard transactions subscription next:', e);
        }
      },
      error: (err) => {
        console.error('Error loading dashboard transactions:', err);
      }
    });
  }
}
