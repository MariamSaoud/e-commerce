import { IsBoolean, IsNotEmpty, IsNumber, IsString } from "class-validator"

export class addProductDto {
  @IsString()
  @IsNotEmpty()
  name:string  
  @IsString()
  @IsNotEmpty()        
  description:string    
  @IsBoolean()
  @IsNotEmpty()
  availability:boolean
  @IsString()
  @IsNotEmpty() 
  barcode:string        
  @IsNumber()
  @IsNotEmpty()
  price:number
  @IsString()
  @IsNotEmpty()          
  notes:string 
  @IsNumber()
  @IsNotEmpty()  
  quantity:number
}