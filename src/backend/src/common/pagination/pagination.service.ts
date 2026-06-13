import { Injectable } from '@nestjs/common';
import {
  PaginationDto,
  PaginatedResponse,
  PaginationMeta,
} from './pagination.dto';

/**
 * Reusable pagination service for all database queries
 * Handles skip/take calculation and pagination metadata
 */
@Injectable()
export class PaginationService {
  /**
   * Calculate skip value based on page and limit
   */
  calculateSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Paginate data with metadata
   * @param data The array of items to paginate
   * @param total The total count of items (before pagination)
   * @param pagination The pagination query parameters
   * @returns Paginated response with metadata
   */
  paginate<T>(
    data: T[],
    total: number,
    pagination: PaginationDto,
  ): PaginatedResponse<T> {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 20;

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Helper method to execute paginated query
   * @param findMany Function that executes the find many query with skip/take
   * @param count Function that executes the count query
   * @param pagination The pagination query parameters
   * @returns Paginated response with metadata
   */
  async executePaginatedQuery<T>(
    findMany: (skip: number, take: number) => Promise<T[]>,
    count: () => Promise<number>,
    pagination: PaginationDto,
  ): Promise<PaginatedResponse<T>> {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 20;
    const skip = this.calculateSkip(page, limit);

    const [data, total] = await Promise.all([findMany(skip, limit), count()]);

    return this.paginate(data, total, pagination);
  }
}
