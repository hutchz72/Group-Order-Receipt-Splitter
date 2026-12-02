namespace ProjectBE.Requests;

public class CreateRoomRequest
{
    public string Name { get; set; } = string.Empty;
    public int UserId { get; set; }
}