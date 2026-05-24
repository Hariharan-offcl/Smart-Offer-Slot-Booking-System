using System;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.DTOs;

public record SlotDto(
    Guid Id,
    Guid OfferId,
    DateTime SlotDate,
    TimeSpan StartTime,
    TimeSpan EndTime,
    int Capacity,
    int BookedCount,
    int AvailableCount,
    SlotStatus Status,
    Guid Version
);

public record CreateSlotDto(
    Guid OfferId,
    DateTime SlotDate,
    TimeSpan StartTime,
    TimeSpan EndTime,
    int Capacity
);

public record UpdateSlotDto(
    DateTime SlotDate,
    TimeSpan StartTime,
    TimeSpan EndTime,
    int Capacity,
    SlotStatus Status
);
