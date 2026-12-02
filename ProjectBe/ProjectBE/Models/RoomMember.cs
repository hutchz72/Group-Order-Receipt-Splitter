using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectBE.Models;

[Table("room_members")]
public class RoomMember
{
    public int Id { get; set; }
    [Column("room_id")]
    public int RoomId { get; set; }
    [Column("user_id")]
    public int UserId { get; set; }

    public Room Room { get; set; } = null!;
    public User User { get; set; } = null!;
}