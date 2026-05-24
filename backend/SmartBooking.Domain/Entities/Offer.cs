using System;
using System.Collections.Generic;
using SmartBooking.Domain.Enums;

namespace SmartBooking.Domain.Entities;

public class Offer
{
    public Guid Id { get; set; }
    public Guid BusinessId { get; set; }
    public Business? Business { get; set; }

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal OriginalPrice { get; set; }
    public decimal OfferPrice { get; set; }
    public decimal DiscountPercentage { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int MaxBookingPerCustomer { get; set; } = 1;
    public string TermsAndConditions { get; set; } = string.Empty;
    public OfferStatus Status { get; set; } = OfferStatus.Draft;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<OfferSlot> Slots { get; set; } = new List<OfferSlot>();
}
