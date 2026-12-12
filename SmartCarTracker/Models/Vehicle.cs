using System.ComponentModel.DataAnnotations;

namespace SmartCarTracker.Models
{
    public class Vehicle
    {
        public int id { get; set; }

        [Required(ErrorMessage = "Please enter the car brand.")]
        [StringLength(30)]
        [Display(Name = "Car Brand")]
        public string carBrand { get; set; }

        [Required(ErrorMessage = "Please enter the model year.")]
        [Range(1990, 2030, ErrorMessage = "Enter a year from 1990 to next year.")]
        [Display(Name = "Car Model (Year)")]
        public int? carYear { get; set; }

        [StringLength(7)]
        [Display(Name = "Color")]
        public string carColor { get; set; }

        [Required(ErrorMessage = "Please enter the plate number.")]
        [StringLength(10, MinimumLength = 2, ErrorMessage = "The plate number must have 2 to 10 characters.")]
        [Display(Name = "Plate Number")]
        public string plateNumber { get; set; }

        // The email of the user who owns this vehicle. It is set by the controller, not by the form.
        public string ownerEmail { get; set; }
    }
}
