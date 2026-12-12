namespace SmartCarTracker.Models
{
    public class ServiceReminder
    {
        public string status { get; set; }
        public string color { get; set; }
        public string serviceType { get; set; }
        public string vehicleName { get; set; }
        public int dueKm { get; set; }
        public int lastKm { get; set; }
    }
}
