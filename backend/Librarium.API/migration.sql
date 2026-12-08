START TRANSACTION;
CREATE TABLE "CampaignCharacters" (
    "CampaignId" uuid NOT NULL,
    "CharacterId" uuid NOT NULL,
    CONSTRAINT "PK_CampaignCharacters" PRIMARY KEY ("CampaignId", "CharacterId")
);

CREATE TABLE "CampaignPlayers" (
    "CampaignId" uuid NOT NULL,
    "UserId" text NOT NULL,
    CONSTRAINT "PK_CampaignPlayers" PRIMARY KEY ("CampaignId", "UserId")
);

INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
VALUES ('20261207094403_AddCampaignPlayersAndCharacters', '10.0.12');

COMMIT;

