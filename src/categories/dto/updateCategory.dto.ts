import { IsOptional, IsString } from "class-validator";

export class updateCategoryDto{
    @IsOptional()
    @IsString()
    name:string
}