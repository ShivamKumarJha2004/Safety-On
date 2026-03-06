import { Injectable } from '@nestjs/common';
import { PaginationDto, PaginationMeta, PaginatedResponse } from '../dto/pagination.dto';

@Injectable()
export class PaginationService {
  /**
   * Create pagination metadata
   */
  createPaginationMeta(
    total: number,
    page: number,
    limit: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);
    
    return {
      currentPage: page,
      itemsPerPage: limit,
      totalItems: total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  /**
   * Create paginated response
   */
  createPaginatedResponse<T>(
    data: T[],
    total: number,
    paginationDto: PaginationDto,
  ): PaginatedResponse<T> {
    const { page = 1, limit = 25 } = paginationDto;
    
    return {
      data,
      pagination: this.createPaginationMeta(total, page, limit),
    };
  }

  /**
   * Calculate skip value for MongoDB queries
   */
  calculateSkip(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Validate and sanitize pagination parameters
   */
  sanitizePagination(paginationDto: PaginationDto): {
    page: number;
    limit: number;
    skip: number;
  } {
    let page = Math.max(1, paginationDto.page || 1);
    let limit = Math.min(100, Math.max(1, paginationDto.limit || 25));
    
    return {
      page,
      limit,
      skip: this.calculateSkip(page, limit),
    };
  }
}
