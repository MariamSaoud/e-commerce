import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class AmountDto {
  @ApiProperty({
    description: 'here you put the amount of money to be paid',
    example: 500,
  })
  @IsNumber()
  @IsNotEmpty()
  amount: string;
}
