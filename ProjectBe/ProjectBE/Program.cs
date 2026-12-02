// --- Database & EF Core ---
using Microsoft.EntityFrameworkCore;
using ProjectBE.Data;

// --- Authentication & JWT ---
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// 1. Register Services (DI Container)
// ==========================================

// Controllers & OpenAPI
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Database Connection (MySQL + AppDbContext)
var connStr = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connStr, ServerVersion.AutoDetect(connStr)));

// JWT Authentication & Authorization
var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });

builder.Services.AddAuthorization();

// CORS (อนุญาตให้ Angular ที่รันบน localhost:4200 เรียก API ได้)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();

// ==========================================
// 2. Configure Middleware Pipeline
// ==========================================

// OpenAPI (เฉพาะตอนรันโหมด Development)
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Redirect HTTP -> HTTPS
app.UseHttpsRedirection();

// CORS (วางก่อน UseAuthentication / UseAuthorization เพื่อให้ preflight request ทำงานราบรื่น)
app.UseCors("AllowAngular");

// Authentication ต้องมาก่อน Authorization เสมอ
app.UseAuthentication();
app.UseAuthorization();

// Map Endpoint ของ Controller ทั้งหมด
app.MapControllers();

app.Run();