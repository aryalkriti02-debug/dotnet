using Microsoft.AspNetCore.Http;

namespace InventoryApi.Dtos
{
    public class ProductFormDto
    {
        public string ProductName { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal MRP { get; set; }
        public IFormFile? ProductImage { get; set; }
    }
}
