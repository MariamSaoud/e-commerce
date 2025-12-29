import { IsNumber, IsOptional } from "class-validator";

export class QuantityDto{
    @IsOptional()
    @IsNumber()
    quantity:number
}
export enum updateKeyQuantity{
    INCREASE,
    DECREASE
}