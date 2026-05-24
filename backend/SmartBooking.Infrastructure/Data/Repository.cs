using Microsoft.EntityFrameworkCore;
using SmartBooking.Application.Interfaces;
using SmartBooking.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace SmartBooking.Infrastructure.Data;

public class Repository<T> : IRepository<T> where T : class
{
    protected readonly SmartBookingDbContext _context;
    protected readonly DbSet<T> _dbSet;

    public Repository(SmartBookingDbContext context)
    {
        _context = context;
        _dbSet = _context.Set<T>();
    }

    public async Task<T?> GetByIdAsync(Guid id)
    {
        IQueryable<T> query = _dbSet;
        query = ApplyIncludes(query);
        return await query.FirstOrDefaultAsync(e => EF.Property<Guid>(e, "Id") == id);
    }

    public async Task<IEnumerable<T>> GetAllAsync()
    {
        IQueryable<T> query = _dbSet;
        query = ApplyIncludes(query);
        return await query.ToListAsync();
    }

    public IQueryable<T> Find(Expression<Func<T, bool>> expression)
    {
        IQueryable<T> query = _dbSet;
        query = ApplyIncludes(query);
        return query.Where(expression);
    }

    public async Task AddAsync(T entity)
    {
        await _dbSet.AddAsync(entity);
    }

    public void Update(T entity)
    {
        _dbSet.Update(entity);
    }

    public void Remove(T entity)
    {
        _dbSet.Remove(entity);
    }

    private static IQueryable<T> ApplyIncludes(IQueryable<T> query)
    {
        // Eager load child navigation properties dynamically based on the entity type
        if (typeof(T) == typeof(Offer))
        {
            query = query.Include("Business").Include("Slots") as IQueryable<T> ?? query;
        }
        else if (typeof(T) == typeof(Booking))
        {
            query = query.Include("Offer").Include("Slot").Include("Offer.Business") as IQueryable<T> ?? query;
        }
        else if (typeof(T) == typeof(OfferSlot))
        {
            query = query.Include("Offer").Include("Offer.Business") as IQueryable<T> ?? query;
        }

        return query;
    }
}
