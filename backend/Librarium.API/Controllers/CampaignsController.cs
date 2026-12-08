using Librarium.API.Contacts;
using Librarium.Application.Services;
using Librarium.Core.DTOs.Campaigns;
using Librarium.Core.DTOs.Characters;
using Librarium.Core.Models;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Librarium.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CampaignsController : ControllerBase
    {
        private readonly ICampaignsService _campaignsService;

        public CampaignsController(ICampaignsService campaignsService)
        {
            _campaignsService = campaignsService;
        }

        [HttpGet]
        public async Task<ActionResult<List<CampaignsResponse>>> GetCampaigns()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }
            
            var campaigns = await _campaignsService.GetAllCampaigns(userId);

            var response = campaigns.Select(b => new CampaignsResponse(b.Id, b.ownerId, b.Name, b.Description));

            return Ok(response);
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<CampaignsResponse>> GetCampaignById(Guid id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }

            var campaign = await _campaignsService.GetCampaignById(id, userId);

            if (campaign == null)
            {
                return NotFound($"Campaign with ID {id} not found for user {userId}");
            }
            
            return Ok(campaign);
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> CreateCampaign([FromBody] CampaignsRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }

            var (campaign, error) = Campaign.Create(
                Guid.NewGuid(),
                userId,
                request.Name,
                request.Description
                );

            if (!string.IsNullOrEmpty(error))
            {
                return BadRequest(error);
            }

            var resp = await _campaignsService.CreateCampaign(campaign, userId);

            return Ok(resp);
        }

        [HttpPut("{id:guid}")]
        public async Task<ActionResult<bool>> UpdateCampaigns(Guid id, [FromBody] CampaignsRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }

            var resp = await _campaignsService.UpdateCampaign(id, userId, request.Name, request.Description);

            if (!resp)
            {
                return NotFound($"Campaign with ID {id} not found for user {userId}");
            }
            
            return Ok(resp);
        }

        [HttpDelete("{id:guid}")]
        public async Task<ActionResult<bool>> DeleteCampaign(Guid id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }
            
            bool resp = await _campaignsService.DeleteCampaign(id, userId);
            
            if (!resp)
            {
                return NotFound($"Campaign with ID {id} not found for user {userId}");
            }

            return Ok(resp);
        }

        [HttpPost("join/{id:guid}")]
        public async Task<ActionResult<bool>> JoinCampaign(Guid id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }

            bool resp = await _campaignsService.JoinCampaign(id, userId);

            if (!resp)
            {
                return NotFound($"Campaign with ID {id} not found for user {userId}");
            }
            
            return Ok(resp);
        }

        [HttpPost("{campaignId:guid}/characters/{characterId:guid}")]
        public async Task<ActionResult<bool>> AddCharacter(Guid campaignId, Guid characterId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }

            var added = await _campaignsService.AddCharacter(campaignId, characterId);

            if (!added)
            {
                return NotFound("Campaign or character unavailable.");
            }
            
            return Ok(true);
        }

        [HttpGet("{campaignId:guid}/characters")]
        public async Task<ActionResult<List<CharacterDto>>> GetAllCampaignCharacters(Guid campaignId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated!");
            }
            
            return await _campaignsService.GetCampaignCharacters(campaignId, userId);
        }

        [HttpGet("{campaignId:guid}/players")]
        public async Task<ActionResult<List<PlayerDto>>> GetAllCampaignPlayers(Guid campaignId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized("You are not registrated");
            }

            return await _campaignsService.GetCampaignPlayers(campaignId, userId);
        }
    }
}
