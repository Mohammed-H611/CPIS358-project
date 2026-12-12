namespace SmartCarTracker.Models
{
    // Not a database table. The Records controller makes these from the saved records.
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
