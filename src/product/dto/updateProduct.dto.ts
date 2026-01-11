import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class updateProductDto {
  @ApiPropertyOptional({
    description: 'product name',
    example: 'BUENNO',
  })
  @IsString()
  @IsOptional()
  name: string;
  @IsString()
  @IsOptional()
  description: string;
  @ApiPropertyOptional({
    description: 'enter barcode for your product',
    example: '123453528192878903',
  })
  @IsString()
  @IsOptional()
  barcode: string;
  @IsNumber()
  @IsOptional()
  price: number;
  @ApiPropertyOptional({
    description: 'how to eat ? temperature?',
    example: 'put it in a low temperature far from fire',
  })
  @IsString()
  @IsOptional()
  notes: string;
  @ApiPropertyOptional({
    description: 'number of the product units',
    example: 10,
  })
  @IsNumber()
  @IsOptional()
  quantity: number;
  @IsNumber()
  @IsOptional()
  category_id: number;
}
