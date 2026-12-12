using System.ComponentModel.DataAnnotations;

namespace SmartCarTracker.Models
{
    // One row for each person who signs up.
    public class UserAccount
    {
        public int id { get; set; }

        [Required]
        [StringLength(50)]
        [Display(Name = "Full Name")]
        public string fullName { get; set; }

        [Required]
        [StringLength(100)]
        public string email { get; set; }

        // We never save the real password, only a hash of it.
        [Required]
        public string password { get; set; }
    }
}
