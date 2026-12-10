using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Librarium.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class Redone : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Characters",
                table: "Campaigns");

            migrationBuilder.DropColumn(
                name: "Players",
                table: "Campaigns");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<List<Guid>>(
                name: "Characters",
                table: "Campaigns",
                type: "uuid[]",
                nullable: false);

            migrationBuilder.AddColumn<List<string>>(
                name: "Players",
                table: "Campaigns",
                type: "text[]",
                nullable: false);
        }
    }
}
