import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
export class SignupDto {
  @ApiProperty({ description: 'first name', example: 'Mariam' })
  @IsNotEmpty()
  @IsString()
  first_name: string;
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: 'middle name/Father name',
    example: 'Elias',
  })
  middle_name: string;
  @ApiProperty({ description: 'last name', example: 'Saoud' })
  @IsNotEmpty()
  @IsString()
  last_name: string;
  @ApiProperty({
    description: 'where do you live?',
    example: 'Syria-Lattakia',
  })
  @IsNotEmpty()
  @IsString()
  full_address: string;
  @ApiProperty({
    description: 'your email',
    example: 'lovelymarmoush.saoud14@gmail.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;
  @ApiProperty({
    description: 'your password - keep it secret',
    example: 'Ma@ri@m',
  })
  @IsNotEmpty()
  @IsString()
  password: string;
  @ApiProperty({
    description: 'your mobile number',
    example: '+9639******',
  })
  @IsNotEmpty()
  @IsString()
  mobile_number: string;
}
export enum ROLE {
  ADMIN = 'ADMIN',
  USER = 'USER',
  VENDOR = 'VENDOR',
}
