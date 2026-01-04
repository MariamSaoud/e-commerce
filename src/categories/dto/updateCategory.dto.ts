import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class updateCategoryDto {
  @ApiPropertyOptional({
    description: 'category name',
    example: 'CHOCOLATES',
  })
  @IsOptional()
  @IsString()
  name: string;
}
