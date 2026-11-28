namespace Librarium.DataAccess.Entities
{
    public class CampaignEntity
    {
        public Guid Id { get; set; }
        public string? ownerId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<string> Players { get; set; } = new List<string>();
        public List<Guid> Characters { get; set; }= new List<Guid>();
    }
}
