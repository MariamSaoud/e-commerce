import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class refreshTokenDto {
  @ApiProperty({
    description: 'your refresh token',
    example: 'ertyuiopgyujiopoiuhgfdfghjop;lkjhgfd',
  })
  @IsNotEmpty()
  @IsString()
  refresh_token: string;
}
