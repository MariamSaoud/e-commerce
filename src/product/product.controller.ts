import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { ProductService } from './product.service.js';
import { addProductDto } from './dto/addProduct.dto.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { updateProductDto } from './dto/updateProduct.dto.js';

@Controller('products')
export class ProductController {
    constructor(private productService:ProductService){}
    @Post(':category_id')
    @Roles(ROLE.VENDOR,ROLE.ADMIN)
    @UseGuards(JwtGuard,RolesGuard)
    addProduct(@Body() dto:addProductDto,@Param('category_id',ParseIntPipe) category_id:number,@GetUser('user_id') user_id:number){
        return this.productService.addProduct(dto,category_id,user_id)
    }
    @Patch(':product_id')
    @Roles(ROLE.VENDOR,ROLE.ADMIN)
    @UseGuards(JwtGuard,RolesGuard)
    updateProductDetails(@Body() dto:updateProductDto,@Param('product_id',ParseIntPipe) product_id:number,@GetUser('user_id') user_id:number,@GetUser('role') role:string){
        return this.productService.updateProductDetails(dto,product_id,user_id,role)
    }
    @Delete(':product_id')
    @Roles(ROLE.VENDOR,ROLE.ADMIN)
    @UseGuards(JwtGuard,RolesGuard)
    deleteProductDetails(@Param('product_id',ParseIntPipe) product_id:number,@GetUser('user_id') user_id:number,@GetUser('role') role:string){
        return this.productService.deleteProductDetails(product_id,user_id,role)
    }
    @Patch('availability/:product_id')
    @Roles(ROLE.VENDOR)
    @UseGuards(JwtGuard,RolesGuard)
    changeAvailability(@Param('product_id',ParseIntPipe) product_id:number,@GetUser('user_id') user_id:number){
        return this.productService.changeAvailability(product_id,user_id)
    }
    @Get('vendor')    
    @Roles(ROLE.VENDOR,ROLE.ADMIN)
    @UseGuards(JwtGuard,RolesGuard)
    readMyProducts(@GetUser('user_id') user_id:number,@Query('limit',ParseIntPipe) limit:number,@Query('page',ParseIntPipe) page:number,@GetUser('role') role:string){
        return this.productService.readMyProducts(user_id,role,page,limit)
    }
    //upload images for their product  --vendor privilege
    //suspend/deactivate product --admin
    //search product --public
}