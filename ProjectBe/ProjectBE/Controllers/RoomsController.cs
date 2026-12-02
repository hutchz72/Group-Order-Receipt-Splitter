using Microsoft.AspNetCore.Mvc;
using ProjectBE.Models;
using ProjectBE.Data;
using Microsoft.EntityFrameworkCore;
using ProjectBE.Requests;

//namespace ถ้าใส่; ก็จะทำให้ไม่ต้องใส่ ปีกกาหลัง แต่ถ้า ไม่ใส่; ก็ต้องมีปีกกา ตัวอย่างดูได้ที่ ProductsController.cs และ RoomsController.cs
namespace ProjectBE.Controllers;

    [ApiController]
    //controller มันเอามาจาก RoomsController แล้วตัด controller และตัวเล็กทิ้ง เลยกลายเป็น api/rooms
    [Route("api/[controller]")]
    public class RoomsController : ControllerBase
    {
        private readonly AppDbContext _db;
        public RoomsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<List<Room>>> GetAll()
        {
            return await _db.Rooms.ToListAsync();
        }

        [HttpGet("{roomCode}")]
        public async Task<ActionResult<Room>> GetById(string roomCode)
        {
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
            const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
            string code;
        do
        {
            code = new string(Enumerable.Range(0, 6)
                .Select(_ => chars[Random.Shared.Next(chars.Length)])
                .ToArray());
        }
        while (await _db.Rooms.AnyAsync(r => r.RoomCode == code));

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == request.UserId);

        if(user == null)
        {
            return NotFound("User not found.");
        }

        var room = new Room
            {
                RoomCode = code,
                Name = request.Name,
                UserId = request.UserId,
                CreatedAt = DateTime.UtcNow
            };
            _db.Rooms.Add(room);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { roomCode = room.RoomCode }, room);
        }

        [HttpPut("{roomCode}")]
        public async Task<ActionResult<Room>> UpdateRoom(string roomCode, CreateRoomRequest request)
        {
            var room = await _db.Rooms.FirstOrDefaultAsync(r => r.RoomCode == roomCode);
            if (room == null)
            {
                return NotFound();
            }
            room.Name = request.Name;
            await _db.SaveChangesAsync();
            return room;
        }

        [HttpPost("{roomCode}/join")]
        public async Task<ActionResult<Room>> JoinRoom(string roomCode, RoomMember roomMember)
        {
            var room = await _db.Rooms.FirstOrDefaultAsync(r => r.RoomCode == roomCode);
            if (room == null)
            {
                return NotFound();
            }
            // Check if the user is already a member of the room
            var existingMember = await _db.RoomMembers
                .FirstOrDefaultAsync(m => m.RoomId == room.Id && m.UserId == roomMember.UserId);
            if (existingMember != null)
            {
                return BadRequest("User is already a member of this room.");
            }
            // Add the user to the room
            roomMember.RoomId = room.Id;
            _db.RoomMembers.Add(roomMember);
            await _db.SaveChangesAsync();
            return Ok(room);
        }

        [HttpDelete("{roomCode}/leave")]
        public async Task<ActionResult> LeaveRoom(string roomCode, int userId)
        {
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