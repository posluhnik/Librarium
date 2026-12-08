using Librarium.Core.Models;
using Librarium.DataAccess.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<CampaignEntity> Campaigns { get; set; }
    public DbSet<CharacterEntity> Characters { get; set; }
    public DbSet<CampaignPlayer> CampaignPlayers { get; set; }
    public DbSet<CampaignCharacter> CampaignCharacters { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<CampaignPlayer>()
            .HasKey(x => new { x.CampaignId, x.UserId });
        modelBuilder.Entity<CampaignCharacter>()
            .HasKey(x => new { x.CampaignId, x.CharacterId });
    }
}