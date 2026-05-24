using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SmartBooking.Application.DTOs;
using SmartBooking.Application.Interfaces;
using SmartBooking.Domain.Entities;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Application.Services;

public class BookingService : IBookingService
{
    private readonly IUnitOfWork _unitOfWork;

    public BookingService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<BookingDto> CreateBookingAsync(CreateBookingDto dto)
    {
        var offerRepository = _unitOfWork.Repository<Offer>();
        var slotRepository = _unitOfWork.Repository<OfferSlot>();
        var bookingRepository = _unitOfWork.Repository<Booking>();

        // 1. Validate Offer exists and is active/not expired
        var offer = await offerRepository.GetByIdAsync(dto.OfferId) 
            ?? throw new KeyNotFoundException("Offer not found.");

        if (offer.Status != OfferStatus.Active)
        {
            throw new InvalidOperationException("This offer is currently not active.");
        }

        if (offer.EndDate.Date < DateTime.UtcNow.Date)
        {
            throw new InvalidOperationException("This offer has expired and cannot be booked.");
        }

        // 2. Validate Slot exists and is available
        var slot = await slotRepository.GetByIdAsync(dto.SlotId)
            ?? throw new KeyNotFoundException("Slot not found.");

        if (slot.Status != SlotStatus.Available)
        {
            throw new InvalidOperationException("This slot is not available for booking.");
        }

        if (slot.SlotDate.Date < DateTime.UtcNow.Date)
        {
            throw new InvalidOperationException("This slot has expired.");
        }

        // 3. Capacity Checks
        int availableSeats = slot.Capacity - slot.BookedCount;
        if (slot.BookedCount >= slot.Capacity || availableSeats <= 0)
        {
            throw new InvalidOperationException("This slot is already full.");
        }

        if (dto.PeopleCount <= 0)
        {
            throw new ArgumentException("Number of people must be greater than zero.");
        }

        if (dto.PeopleCount > availableSeats)
        {
            throw new InvalidOperationException($"Cannot book {dto.PeopleCount} seats. Only {availableSeats} seats remaining.");
        }

        // 4. Same Phone Number Max Booking Limit Check
        var existingBookings = bookingRepository.Find(b => 
            b.OfferId == dto.OfferId && 
            b.CustomerPhone == dto.CustomerPhone && 
            b.Status != BookingStatus.Cancelled
        ).ToList();

        int bookingCount = existingBookings.Count;
        if (bookingCount >= offer.MaxBookingPerCustomer)
        {
            throw new InvalidOperationException($"Same phone number cannot exceed the maximum booking limit of {offer.MaxBookingPerCustomer} for this offer.");
        }

        // Generate Booking Reference Number: e.g. "BK-123456"
        string bookingRef = GenerateBookingRef();
        while (bookingRepository.Find(b => b.BookingReference == bookingRef).Any())
        {
            bookingRef = GenerateBookingRef();
        }

        // Create the booking record
        var booking = new Booking
        {
            Id = Guid.NewGuid(),
            BookingReference = bookingRef,
            OfferId = dto.OfferId,
            SlotId = dto.SlotId,
            CustomerName = dto.CustomerName,
            CustomerPhone = dto.CustomerPhone,
            CustomerEmail = dto.CustomerEmail,
            PeopleCount = dto.PeopleCount,
            SpecialNote = dto.SpecialNote,
            Status = BookingStatus.Confirmed, // Default is confirmed since booking is successful
            CreatedAt = DateTime.UtcNow
        };

        // Increment BookedCount on the Slot
        slot.BookedCount += dto.PeopleCount;

        // If slot capacity is reached, update status to full
        if (slot.BookedCount >= slot.Capacity)
        {
            slot.Status = SlotStatus.Full;
        }

        // Update Slot (which carries Guid Version for concurrency check)
        slot.Version = Guid.NewGuid();
        slotRepository.Update(slot);

        await bookingRepository.AddAsync(booking);

        try
        {
            await _unitOfWork.CompleteAsync();
        }
        catch (Exception ex)
        {
            // If concurrency check fails, EF Core throws a DbUpdateConcurrencyException
            // Catching it here and throwing a friendly message
            if (ex.GetType().Name.Contains("Concurrency") || ex.InnerException?.Message.Contains("concurrency") == true)
            {
                throw new InvalidOperationException("The slot was updated or booked by another customer. Please try again.");
            }
            throw;
        }

        return await GetBookingByIdAsync(booking.Id) ?? throw new Exception("Error retrieving created booking.");
    }

    public async Task<IEnumerable<BookingDto>> GetBookingsAsync()
    {
        var bookings = await _unitOfWork.Repository<Booking>().GetAllAsync();
        return bookings.Select(MapToDto).ToList();
    }

    public async Task<BookingDto?> GetBookingByIdAsync(Guid id)
    {
        var booking = await _unitOfWork.Repository<Booking>().GetByIdAsync(id);
        if (booking == null) return null;

        return MapToDto(booking);
    }

    public async Task<BookingDto> UpdateBookingStatusAsync(Guid id, BookingStatus status)
    {
        var bookingRepository = _unitOfWork.Repository<Booking>();
        var booking = await bookingRepository.GetByIdAsync(id) 
            ?? throw new KeyNotFoundException("Booking not found.");

        var oldStatus = booking.Status;
        booking.Status = status;

        // Handle booked count adjustment if status changes to/from Cancelled
        if (status == BookingStatus.Cancelled && oldStatus != BookingStatus.Cancelled)
        {
            // Reduce booked count on slot
            var slot = await _unitOfWork.Repository<OfferSlot>().GetByIdAsync(booking.SlotId);
            if (slot != null)
            {
                slot.BookedCount = Math.Max(0, slot.BookedCount - booking.PeopleCount);
                if (slot.BookedCount < slot.Capacity && slot.Status == SlotStatus.Full)
                {
                    slot.Status = SlotStatus.Available;
                }
                slot.Version = Guid.NewGuid();
                _unitOfWork.Repository<OfferSlot>().Update(slot);
            }
        }
        else if (oldStatus == BookingStatus.Cancelled && status != BookingStatus.Cancelled)
        {
            // Re-increment booked count on slot if un-cancelled
            var slot = await _unitOfWork.Repository<OfferSlot>().GetByIdAsync(booking.SlotId);
            if (slot != null)
            {
                if (slot.BookedCount + booking.PeopleCount > slot.Capacity)
                {
                    throw new InvalidOperationException("Cannot restore booking. Slot capacity is full.");
                }
                slot.BookedCount += booking.PeopleCount;
                if (slot.BookedCount >= slot.Capacity)
                {
                    slot.Status = SlotStatus.Full;
                }
                slot.Version = Guid.NewGuid();
                _unitOfWork.Repository<OfferSlot>().Update(slot);
            }
        }

        bookingRepository.Update(booking);
        await _unitOfWork.CompleteAsync();

        return MapToDto(booking);
    }

    private static string GenerateBookingRef()
    {
        var random = new Random();
        return $"BK-{random.Next(100000, 999999)}";
    }

    private static BookingDto MapToDto(Booking booking)
    {
        return new BookingDto(
            booking.Id,
            booking.BookingReference,
            booking.OfferId,
            booking.Offer?.Title ?? string.Empty,
            booking.SlotId,
            booking.Slot?.SlotDate ?? DateTime.MinValue,
            booking.Slot?.StartTime ?? TimeSpan.Zero,
            booking.Slot?.EndTime ?? TimeSpan.Zero,
            booking.CustomerName,
            booking.CustomerPhone,
            booking.CustomerEmail,
            booking.PeopleCount,
            booking.SpecialNote,
            booking.Status,
            booking.CreatedAt,
            booking.Offer?.Business?.Name ?? string.Empty
        );
    }
}
