import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator"

export class updateProductDto {
  @IsString()
  @IsOptional()
  name:string  
  @IsString()
  @IsOptional()        
  description:string    
  @IsBoolean()
  @IsOptional()
  availability:boolean
  @IsString()
  @IsOptional() 
  barcode:string        
  @IsNumber()
  @IsOptional()
  price:number
  @IsString()
  @IsOptional()          
  notes:string 
  @IsNumber()
  @IsOptional()  
  quantity:number
}