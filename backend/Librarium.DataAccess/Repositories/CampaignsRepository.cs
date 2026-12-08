using System.Data.SqlTypes;
using Librarium.Core.DTOs.Campaigns;
using Librarium.Core.DTOs.Characters;
using Librarium.Core.Models;
using Librarium.DataAccess.Entities;
using Microsoft.EntityFrameworkCore;

namespace Librarium.DataAccess.Repositories
{
    public class CampaignsRepository : ICampaignsRepository
    {
        private readonly ApplicationDbContext _context;

        public CampaignsRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Campaign>> Get(string? userId)
        {
            var campaignEntities = await _context.Campaigns
                .AsNoTracking()
                .Where(c => c.ownerId == userId || _context.CampaignPlayers.Any(p => p.CampaignId == c.Id && p.UserId == userId))
                .ToListAsync();

            var campaigns = campaignEntities
                .Select(c => Campaign.Create(c.Id, c.ownerId, c.Name, c.Description).campaign)
                .OfType<Campaign>()
                .ToList();

            return campaigns;
        }

        public async Task<Campaign?> GetById(Guid id, string? userId)
        {
            bool isPlayer = await _context.CampaignPlayers
                .AnyAsync(c => c.CampaignId == id && c.UserId == userId);

            var query = _context.Campaigns
                .Where(b => b.Id == id && (b.ownerId == userId || isPlayer));

            return await query
                .Select(b => Campaign.Create(b.Id, b.ownerId, b.Name, b.Description).campaign)
                .FirstOrDefaultAsync();
        }

        public async Task<Guid> Create(Campaign Campaign, string? userId)
        {
            var CampaignEntity = new CampaignEntity
            {
                Id = Campaign.Id,
                ownerId = userId,
                Name = Campaign.Name,
                Description = Campaign.Description,
            };

            await _context.Campaigns.AddAsync(CampaignEntity);
            await _context.SaveChangesAsync();

            return Campaign.Id;
        }

        public async Task<bool> Update(Guid id, string? userId, string name, string description)
        {
            var query = _context.Campaigns
                .Where(b => b.Id == id && b.ownerId == userId);

            int updatedCount = await query.ExecuteUpdateAsync(s => s
                .SetProperty(b => b.Name, name)
                .SetProperty(b => b.Description, description));

            return updatedCount > 0;
        }

        public async Task<bool> Delete(Guid id, string? userId)
        {
            var query = _context.Campaigns
                .Where(b => b.Id == id && b.ownerId == userId);
            
            int deletedCount = await query.ExecuteDeleteAsync();
            
            if (deletedCount == 0)
                return false;

            return deletedCount > 0;
        }

        public async Task<bool> Join(Guid campaignId, string? userId)
        {
            var inserted = await _context.Database.ExecuteSqlInterpolatedAsync(
                $"""
                INSERT INTO "CampaignPlayers" ("CampaignId", "UserId")
                VALUES ({campaignId}, {userId})
                ON CONFLICT ("CampaignId", "UserId") DO NOTHING
                """);
            
            return inserted > 0;
        }

        public async Task<bool> AddChar(Guid campaignId, Guid characterId)
        {
            var inserted = await _context.Database.ExecuteSqlInterpolatedAsync(
                $"""
                INSERT INTO "CampaignCharacters" ("CampaignId", "CharacterId")
                VALUES ({campaignId}, {characterId})
                ON CONFLICT ("CampaignId", "CharacterId") DO NOTHING
                """);
            
            return inserted > 0;
        }

        public async Task<List<PlayerDto>> GetPlayers(Guid campaignId, string? userId)
        {
            bool isPlayer = await _context.CampaignPlayers
                .AnyAsync(c => c.CampaignId == campaignId && c.UserId == userId);
            bool isOwner = await _context.Campaigns
                .AnyAsync(c => c.Id == campaignId && c.ownerId == userId);

            if (isPlayer || isOwner)
            {
                var players = await (
                    from member in _context.CampaignPlayers
                    join user in _context.Users on member.UserId equals user.Id
                    where member.CampaignId == campaignId
                    orderby user.UserName
                    select new PlayerDto(user.Id, user.UserName)
                ).ToListAsync();

                return players;
            }
            
            return new List<PlayerDto>();
        }

        public async Task<List<CharacterDto>> GetCharacters(Guid campaignId, string? userId)
        {
            bool isPlayer = await _context.CampaignPlayers
                .AnyAsync(c => c.CampaignId == campaignId && c.UserId == userId);
            bool isOwner = await _context.Campaigns
                .AnyAsync(c => c.Id == campaignId && c.ownerId == userId);

            if (isPlayer || isOwner)
            {
                var characters = await (
                    from campaignCharacter in _context.CampaignCharacters
                    join character in _context.Characters on campaignCharacter.CharacterId equals character.Id
                    where  campaignCharacter.CampaignId == campaignId
                    orderby character.Name
                    select new CharacterDto(character.Id, character.ownerId, character.Name, character.Description, character.Race)
                ).ToListAsync();

                return characters;
            }
            
            return new List<CharacterDto>();
        }
    }
}