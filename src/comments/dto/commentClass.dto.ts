import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AddComment {
  @ApiProperty({
    description: 'comment content',
    example: 'BUENNO is the best',
  })
  @IsString()
  comment: string;
}
export class EditComment {
  @ApiPropertyOptional({
    description: 'comment content',
    example: 'BUENNO is the best',
  })
  @IsString()
  @IsOptional()
  comment: string;
}
