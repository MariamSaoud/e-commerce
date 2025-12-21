import { IsEmail, IsNotEmpty, IsString } from "class-validator"
export class SignupDto{
    @IsNotEmpty()
    @IsString()
    first_name:string
    @IsNotEmpty()
    @IsString()
    middle_name:string
    @IsNotEmpty()
    @IsString()
    last_name:string
    @IsNotEmpty()
    @IsString()
    full_address:string
    @IsNotEmpty()
    @IsEmail()
    email:string
    @IsNotEmpty()
    @IsString()
    password:string
    @IsNotEmpty()
    @IsString()
    mobile_number:string
}
export enum ROLE {
    ADMIN,
    USER,
    VENDOR
}