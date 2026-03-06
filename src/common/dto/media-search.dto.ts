import { IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationDto } from './pagination.dto';

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
  PDF = 'pdf',
  ALL = 'all',
}

export enum SortOrder {
  NEWEST = 'newest',
  OLDEST = 'oldest',
}

export class MediaSearchDto extends PaginationDto {
  @ApiProperty({
    required: false,
    description: 'Filter by media type',
    enum: MediaType,
    default: MediaType.ALL,
  })
  @IsEnum(MediaType)
  @IsOptional()
  type?: MediaType = MediaType.ALL;

  @ApiProperty({
    required: false,
    description: 'Sort order',
    enum: SortOrder,
    default: SortOrder.NEWEST,
  })
  @IsEnum(SortOrder)
  @IsOptional()
  sortBy?: SortOrder = SortOrder.NEWEST;
}
