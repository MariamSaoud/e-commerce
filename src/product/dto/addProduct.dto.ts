import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class addProductDto {
  @ApiProperty({
    description: 'product name',
    example: 'BUENNO',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
  @ApiProperty({
    description: 'talk a little about your product',
    example: 'BUENNO is chocolate with coconaut',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
  @ApiProperty({
    description: 'have you got it now to sell?',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  availability: boolean;
  @ApiProperty({
    description: 'enter barcode for your product',
    example: '123453528192878903',
  })
  @IsString()
  @IsNotEmpty()
  barcode: string;
  @ApiProperty({
    description: 'price',
    example: 2.5,
  })
  @IsNumber()
  @IsNotEmpty()
  price: number;
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'how to eat ? temperature?',
    example: 'put it in a low temperature far from fire',
  })
  notes: string;
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({
    description: 'number of the product units',
    example: 10,
  })
  quantity: number;
}
