using System;

namespace InventoryApi.Dtos
{
    public class StockTransactionCreateDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public string Type { get; set; } = "IN"; // "IN" or "OUT"
        public string Remarks { get; set; } = string.Empty;
    }

    public class StockReportItemDto
    {
        public int ProductId { get; set; }
        public string ProductCode { get; set; } = string.Empty;
        public string ProductName { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal MRP { get; set; }
        public string ProductImage { get; set; } = string.Empty;
        public int TotalIn { get; set; }
        public int TotalOut { get; set; }
        public int NetStock { get; set; }
    }

    public class TransactionHistoryDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public string Type { get; set; } = string.Empty;
        public DateTime TransactionDate { get; set; }
        public string Remarks { get; set; } = string.Empty;
    }
}
