using System.Linq;
using InventoryApi.Models;

namespace InventoryApi.Data
{
    public static class DbInitializer
    {
        public static void Initialize(InventoryDbContext context)
        {
            context.Database.EnsureCreated();

            // Seed roles if they don't exist
            if (!context.Roles.Any())
            {
                context.Roles.AddRange(
                    new Role { Id = 1, Name = "Admin" },
                    new Role { Id = 2, Name = "Manager" },
                    new Role { Id = 3, Name = "User" }
                );
                context.SaveChanges();
            }

            // Check if admin user exists, if not, create it with Admin role (Id=1)
            if (!context.Users.Any(u => u.Username == "admin"))
            {
                var adminUser = new User
                {
                    Username = "admin",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                    RoleId = 1 // Admin Role Id
                };
                context.Users.Add(adminUser);
                context.SaveChanges();
            }
            else
            {
                // Ensure existing admin has Admin role
                var admin = context.Users.FirstOrDefault(u => u.Username == "admin");
                if (admin != null && admin.RoleId != 1)
                {
                    admin.RoleId = 1;
                    context.SaveChanges();
                }
            }
        }
    }
}
