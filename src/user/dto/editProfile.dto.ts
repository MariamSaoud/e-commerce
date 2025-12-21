import { IsEmail, IsOptional, IsString } from "class-validator"

export class EditProfileDto{
    @IsOptional()
    @IsString()
    first_name:string
    @IsOptional()
    @IsString()
    middle_name:string
    @IsOptional()
    @IsString()
    last_name:string
    @IsOptional()
    @IsString()
    full_address:string
    @IsOptional()
    @IsEmail()
    email:string
    @IsOptional()
    @IsString()
    mobile_number:string
    }