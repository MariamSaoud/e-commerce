import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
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
}
