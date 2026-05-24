using System;
using System.Collections.Generic;

namespace SmartBooking.Application.DTOs;

public record DashboardSummaryDto(
    int TotalOffers,
    int ActiveOffers,
    int TotalBookings,
    int TodaysBookings,
    int TotalCapacity,
    int BookedSeats,
    int AvailableSeats,
    double ConversionRate,
    List<RecentBookingDto> RecentBookings
);

public record RecentBookingDto(
    Guid Id,
    string BookingReference,
    string CustomerName,
    string OfferName,
    DateTime SlotDate,
    TimeSpan StartTime,
    TimeSpan EndTime,
    int PeopleCount,
    string Status
);
