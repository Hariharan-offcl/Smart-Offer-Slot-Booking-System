using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using SmartBooking.Domain.Entities;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IUnitOfWork _unitOfWork;

    public DashboardService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var offers = await _unitOfWork.Repository<Offer>().GetAllAsync();
        var bookings = await _unitOfWork.Repository<Booking>().GetAllAsync();
        var slots = await _unitOfWork.Repository<OfferSlot>().GetAllAsync();

        var offersList = offers.ToList();
        var bookingsList = bookings.ToList();
        var slotsList = slots.ToList();

        int totalOffers = offersList.Count;
        int activeOffers = offersList.Count(o => o.Status == OfferStatus.Active && o.EndDate.Date >= DateTime.UtcNow.Date);
        int totalBookings = bookingsList.Count;
        
        // Today's bookings in UTC/Local depending on DB
        int todaysBookings = bookingsList.Count(b => b.CreatedAt.Date == DateTime.UtcNow.Date);

        // Capacity and Seats (Only active, non-cancelled bookings count towards capacity)
        int totalCapacity = slotsList.Sum(s => s.Capacity);
        int bookedSeats = bookingsList.Where(b => b.Status != BookingStatus.Cancelled).Sum(b => b.PeopleCount);
        int availableSeats = Math.Max(0, totalCapacity - bookedSeats);

        // Conversion Rate: Booked Seats / Total Capacity
        double conversionRate = totalCapacity > 0 ? ((double)bookedSeats / totalCapacity) * 100 : 0.0;
        conversionRate = Math.Round(conversionRate, 2);

        // Recent Bookings (top 10)
        var recentBookings = bookingsList
            .OrderByDescending(b => b.CreatedAt)
            .Take(10)
            .Select(b => new RecentBookingDto(
                b.Id,
                b.BookingReference,
                b.CustomerName,
                b.Offer?.Title ?? string.Empty,
                b.Slot?.SlotDate ?? DateTime.MinValue,
                b.Slot?.StartTime ?? TimeSpan.Zero,
                b.Slot?.EndTime ?? TimeSpan.Zero,
                b.PeopleCount,
                b.Status.ToString()
            ))
            .ToList();

        return new DashboardSummaryDto(
            totalOffers,
            activeOffers,
            totalBookings,
            todaysBookings,
            totalCapacity,
            bookedSeats,
            availableSeats,
            conversionRate,
            recentBookings
        );
    }
}
