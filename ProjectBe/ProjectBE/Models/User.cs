using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectBE.Models;

[Table("users")]
public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    [Column("password")]
    public string PasswordHash { get; set; } = string.Empty;
}
