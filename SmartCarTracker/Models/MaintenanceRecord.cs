using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartCarTracker.Models
{
    public class MaintenanceRecord
    {
        public int id { get; set; }

        [StringLength(60)]
        [Display(Name = "Vehicle")]
        public string vehicleName { get; set; }

        [Required(ErrorMessage = "Please choose the service type.")]
        [StringLength(30)]
        [Display(Name = "Service Type")]
        public string serviceType { get; set; }

        [Required(ErrorMessage = "Please choose the service date.")]
        [DataType(DataType.Date)]
        [Display(Name = "Service Date")]
        public DateTime? serviceDate { get; set; }

        [Required(ErrorMessage = "Enter the odometer reading in km.")]
        [Range(0, 2000000, ErrorMessage = "Enter the odometer reading in km, from 0 to 2000000.")]
        [Display(Name = "Odometer (km)")]
        public int? odometer { get; set; }

        [Required(ErrorMessage = "Enter the cost in SAR.")]
        [Range(0.01, 1000000, ErrorMessage = "Enter a cost more than 0 SAR.")]
        [Column(TypeName = "decimal(10, 2)")]
        [Display(Name = "Cost (SAR)")]
        public decimal? cost { get; set; }

        [StringLength(20)]
        [Display(Name = "Service Location")]
        public string serviceLocation { get; set; }

        [StringLength(500)]
        [Display(Name = "Notes")]
        public string notes { get; set; }

        public string ownerEmail { get; set; }
    }
}
