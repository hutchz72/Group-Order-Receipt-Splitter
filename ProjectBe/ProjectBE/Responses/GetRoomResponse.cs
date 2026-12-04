using ProjectBE.Models;

namespace ProjectBE.Responses;

public class GetRoomResponse
{
    public List<Room> GetAllRooms { get; set; } = new();
    public List<Room> GetMyOwnedRooms { get; set; } = new();
}