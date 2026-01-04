import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';

export class QuantityDto {
  @ApiPropertyOptional({
    description: 'the product quantity',
    example: 3,
  })
  @IsOptional()
  @IsNumber()
  quantity: number;
}
export enum updateKeyQuantity {
  INCREASE,
  DECREASE,
}
