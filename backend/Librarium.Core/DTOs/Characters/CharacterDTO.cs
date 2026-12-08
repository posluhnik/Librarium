namespace Librarium.Core.DTOs.Characters;

public record CharacterDto(Guid Id, string ownerId, string Name, string Description, string Race);