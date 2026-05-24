using SmartBooking.Domain.Entities;

namespace SmartBooking.Application.Interfaces;

public interface IJwtTokenGenerator
{
    string GenerateToken(User user);
}
