using Microsoft.EntityFrameworkCore;
using SmartCarTracker.Models;

namespace SmartCarTracker.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Each DbSet becomes a table in the database.
        public DbSet<UserAccount> UserAccount { get; set; }
        public DbSet<Vehicle> Vehicle { get; set; }
        public DbSet<MaintenanceRecord> MaintenanceRecord { get; set; }
    }
}
