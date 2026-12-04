using System.ComponentModel.DataAnnotations.Schema;

namespace ProjectBE.Models;

[Table("rooms")]
public class Room
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    [Column("user_id")]
    public int UserId { get; set; }
    [Column("room_code")]
    public string RoomCode { get; set; } = string.Empty;
    [Column("status")]
    public RoomStatus Status { get; set;  }
    [Column("created_at")]
    public DateTime CreatedAt { get; set; }
    public User User { get; set; } = null!;

    //ไว้สำหรับเก็บสมาชิกของห้องนี้
    public ICollection<RoomMember> Members { get; set; } = new List<RoomMember>();

    public enum RoomStatus
    {
        selecting_order,
        payment_order,
        closed_order
    }

}