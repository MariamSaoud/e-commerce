import { IsOptional, IsString } from "class-validator";

export class AddComment{
    @IsString()
    comment:string
}
export class EditComment{
    @IsString()
    @IsOptional()
    comment:string
}