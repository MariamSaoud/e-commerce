import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class EditProfileDto {
  @ApiPropertyOptional({ description: 'first name', example: 'Mariam' })
  @IsOptional()
  @IsString()
  first_name: string;
  @ApiPropertyOptional({
    description: 'middle name/Father name',
    example: 'Elias',
  })
  @IsOptional()
  @IsString()
  middle_name: string;
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'last name', example: 'Saoud' })
  last_name: string;
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'where do you live?',
    example: 'Syria-Lattakia',
  })
  full_address: string;
  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({
    description: 'your email',
    example: 'lovelymarmoush.saoud14@gmail.com',
  })
  email: string;
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: 'your mobile number',
    example: '+9639******',
  })
  mobile_number: string;
}
