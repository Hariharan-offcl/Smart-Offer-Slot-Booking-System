using System;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Domain.Entities;

public class OfferSlot
{
    public Guid Id { get; set; }
    public Guid OfferId { get; set; }
    public Offer? Offer { get; set; }

    public DateTime SlotDate { get; set; }
    public TimeSpan StartTime { get; set; }
    public TimeSpan EndTime { get; set; }
    public int Capacity { get; set; }
    public int BookedCount { get; set; }
    public SlotStatus Status { get; set; } = SlotStatus.Available;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Concurrency token for Optimistic Concurrency Control (OCC)
    public Guid Version { get; set; } = Guid.NewGuid();
}
