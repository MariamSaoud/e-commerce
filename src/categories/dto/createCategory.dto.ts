import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'category name',
    example: 'CHOCOLATES',
  })
  @IsString()
  name: string;
}
