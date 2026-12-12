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

        public DbSet<UserAccount> UserAccount { get; set; }
        public DbSet<Vehicle> Vehicle { get; set; }
        public DbSet<MaintenanceRecord> MaintenanceRecord { get; set; }
    }
}
