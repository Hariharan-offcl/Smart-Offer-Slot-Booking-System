using Microsoft.EntityFrameworkCore;
using SmartBooking.Domain.Entities;
using System;

namespace SmartBooking.Infrastructure.Data;

public class SmartBookingDbContext : DbContext
{
    public SmartBookingDbContext(DbContextOptions<SmartBookingDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Business> Businesses => Set<Business>();
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<OfferSlot> OfferSlots => Set<OfferSlot>();
    public DbSet<Booking> Bookings => Set<Booking>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(150);
            entity.HasIndex(e => e.Email).IsUnique();
        });

        // Configure Business
        modelBuilder.Entity<Business>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(150);
        });

        // Configure Offer
        modelBuilder.Entity<Offer>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(100);
            entity.Property(e => e.OriginalPrice).HasColumnType("decimal(18,2)");
            entity.Property(e => e.OfferPrice).HasColumnType("decimal(18,2)");
            entity.Property(e => e.DiscountPercentage).HasColumnType("decimal(18,2)");

            entity.HasOne(e => e.Business)
                .WithMany()
                .HasForeignKey(e => e.BusinessId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure OfferSlot
        modelBuilder.Entity<OfferSlot>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Version).IsConcurrencyToken();

            entity.HasOne(e => e.Offer)
                .WithMany(e => e.Slots)
                .HasForeignKey(e => e.OfferId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure Booking
        modelBuilder.Entity<Booking>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.BookingReference).IsRequired().HasMaxLength(20);
            entity.HasIndex(e => e.BookingReference).IsUnique();

            entity.HasOne(e => e.Offer)
                .WithMany()
                .HasForeignKey(e => e.OfferId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Slot)
                .WithMany()
                .HasForeignKey(e => e.SlotId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Seed Default Admin User
        var adminId = Guid.Parse("00000000-0000-0000-0000-000000000001");
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        modelBuilder.Entity<User>().HasData(new User
        {
            Id = adminId,
            Name = "Admin Owner",
            Email = "admin@smartbooking.com",
            PasswordHash = passwordHash,
            Role = "Admin",
            CreatedAt = new DateTime(2026, 5, 23, 0, 0, 0, DateTimeKind.Utc)
        });

        // Seed Default Business Profile
        var businessId = Guid.Parse("00000000-0000-0000-0000-000000000002");
        modelBuilder.Entity<Business>().HasData(new Business
        {
            Id = businessId,
            Name = "Vibe Gym & Fitness",
            BusinessType = "Gym",
            OwnerName = "Admin Owner",
            Phone = "+919876543210",
            Email = "vibe.gym@smartbooking.com",
            Address = "123 Fitness Street, Active Block",
            City = "Mumbai",
            LogoUrl = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=200",
            OpeningTime = new TimeSpan(6, 0, 0), // 6:00 AM
            ClosingTime = new TimeSpan(22, 0, 0), // 10:00 PM
            CreatedAt = new DateTime(2026, 5, 23, 0, 0, 0, DateTimeKind.Utc)
        });
    }
}
