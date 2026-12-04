using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ProjectBE.Data;
using ProjectBE.Models;
using ProjectBE.Requests;
using ProjectBE.Responses;

//namespace ถ้าใส่; ก็จะทำให้ไม่ต้องใส่ ปีกกาหลัง แต่ถ้า ไม่ใส่; ก็ต้องมีปีกกา ตัวอย่างดูได้ที่ ProductsController.cs และ RoomsController.cs
namespace ProjectBE.Controllers;

[ApiController]
//controller มันเอามาจาก RoomsController แล้วตัด controller และตัวเล็กทิ้ง เลยกลายเป็น api/rooms
[Route("api/[controller]")]
[Authorize]
public class RoomsController : ControllerBase
{
    private readonly AppDbContext _db;

    public RoomsController(AppDbContext db)
    {
        _db = db;
    }

    private bool TryGetUserId(out int userId)
    {
        userId = 0;
        var rawId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                 ?? User.FindFirstValue("sub")
                 ?? User.FindFirstValue("userId");

        return int.TryParse(rawId, out userId);
    }

    [HttpGet]
    public async Task<ActionResult<GetRoomResponse>> GetAll()
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized("Invalid token user id.");
        }

        var allRooms = await _db.Rooms.ToListAsync();

        var myRooms = allRooms
            .Where(r => r.UserId == userId || r.Members.Any(m => m.Id == userId))
            .ToList();

        return Ok(new GetRoomResponse
        {
            GetAllRooms = allRooms,
            GetMyOwnedRooms = myRooms
        });
    }

    [HttpGet("{roomCode}")]
    public async Task<ActionResult<Room>> GetByRoomCode(string roomCode)
    {
        if (!TryGetUserId(out _))
        {
            return Unauthorized("Invalid token user id.");
        }

        var room = await _db.Rooms.FirstOrDefaultAsync(r => r.RoomCode == roomCode);
        if (room == null)
        {
            return NotFound();
        }

        return room;
    }

    [HttpPost]
    public async Task<ActionResult<Room>> CreateRoom(CreateRoomRequest request)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized("Invalid token user id.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return NotFound("User not found.");
        }

        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        string code;
        do
        {
            code = new string(Enumerable.Range(0, 6)
                .Select(_ => chars[Random.Shared.Next(chars.Length)])
                .ToArray());
        }
        while (await _db.Rooms.AnyAsync(r => r.RoomCode == code));

        var room = new Room
        {
            RoomCode = code,
            Name = request.Name,
            UserId = user.Id,
            CreatedAt = DateTime.UtcNow,
            Status = Room.RoomStatus.selecting_order
        };

        _db.Rooms.Add(room);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            var rootMessage = ex.InnerException?.InnerException?.Message
                           ?? ex.InnerException?.Message
                           ?? ex.Message;

            return StatusCode(500, new { error = rootMessage });
        }
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(JoinRoom), new { roomCode = room.RoomCode }, room);
    }

    [HttpPost("{roomCode}/join")]
    public async Task<ActionResult<Room>> JoinRoom(string roomCode)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized("Invalid token user id.");
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return NotFound("User not found.");
        }

        var room = await _db.Rooms.FirstOrDefaultAsync(r => r.RoomCode == roomCode);
        if (room == null)
        {
            return NotFound();
        }

        var existingMember = await _db.RoomMembers
            .FirstOrDefaultAsync(m => m.RoomId == room.Id && m.UserId == user.Id);
        if (existingMember != null)
        {
            return BadRequest("User is already a member of this room.");
        }

        var roomMember = new RoomMember
        {
            RoomId = room.Id,
            UserId = user.Id
        };

        _db.RoomMembers.Add(roomMember);
        await _db.SaveChangesAsync();

        return Ok(room);
    }

    [HttpPut("{roomCode}")]
    public async Task<ActionResult<Room>> UpdateRoom(string roomCode, CreateRoomRequest request)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized("Invalid token user id.");
        }

        var room = await _db.Rooms.FirstOrDefaultAsync(r => r.RoomCode == roomCode);
        if (room == null)
        {
            return NotFound();
        }

        // แนะนำ: เช็กว่าเป็นเจ้าของห้องหรือไม่ (ถ้าไม่ต้องการจำกัดเฉพาะเจ้าของห้อง ให้เอาบล็อกนี้ออกได้)
        if (room.UserId != userId)
        {
            return Forbid();
        }

        room.Name = request.Name;
        await _db.SaveChangesAsync();

        return Ok(room);
    }

    [HttpDelete("{roomCode}/leave")]
    public async Task<ActionResult> LeaveRoom(string roomCode)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized("Invalid token user id.");
        }

        var room = await _db.Rooms.FirstOrDefaultAsync(r => r.RoomCode == roomCode);
        if (room == null)
        {
            return NotFound();
        }

        var roomMember = await _db.RoomMembers
            .FirstOrDefaultAsync(m => m.RoomId == room.Id && m.UserId == userId);
        if (roomMember == null)
        {
            return NotFound("User is not a member of this room.");
        }

        _db.RoomMembers.Remove(roomMember);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
