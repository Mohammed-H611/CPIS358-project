using System.ComponentModel.DataAnnotations;

namespace SmartCarTracker.Models
{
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

        [Required]
        public string password { get; set; }
    }
}
