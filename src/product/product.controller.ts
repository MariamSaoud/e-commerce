import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { RolesGuard } from '../auth/checkRole/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ROLE } from '../auth/dto/signup.dto.js';
import { JwtGuard } from '../auth/jwtStrategy/jwt.guard.js';
import { ProductService } from './product.service.js';
import { addProductDto } from './dto/addProduct.dto.js';
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { updateProductDto } from './dto/updateProduct.dto.js';
import { QuantityDto } from '../cart/dto/QuantityDto.js';

@Controller('products')
export class ProductController {
  constructor(private productService: ProductService) {}
  @Post(':category_id')
  @Roles(ROLE.VENDOR)
  @UseGuards(JwtGuard, RolesGuard)
  addProduct(
    @Body() dto: addProductDto,
    @Param('category_id', ParseIntPipe) category_id: number,
    @GetUser('user_id') user_id: number,
  ) {
    return this.productService.addProduct(dto, category_id, user_id);
  }
  @Post('admin/:category_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  adminAddProduct(
    @Body() dto: addProductDto,
    @Param('category_id', ParseIntPipe) category_id: number,
    @Query('user_id', ParseIntPipe) user_id: number,
  ) {
    return this.productService.addProduct(dto, category_id, user_id);
  }
  @Patch(':product_id')
  @Roles(ROLE.VENDOR, ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  updateProductDetails(
    @Body() dto: updateProductDto,
    @Param('product_id', ParseIntPipe) product_id: number,
    @GetUser('user_id') user_id: number,
    @GetUser('role') role: string,
  ) {
    return this.productService.updateProductDetails(
      dto,
      product_id,
      user_id,
      role,
    );
  }
  @Delete(':product_id')
  @Roles(ROLE.VENDOR, ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  deleteProductDetails(
    @Param('product_id', ParseIntPipe) product_id: number,
    @GetUser('user_id') user_id: number,
    @GetUser('role') role: string,
  ) {
    return this.productService.deleteProductDetails(product_id, user_id, role);
  }
  @Patch('quantity/:product_id') //increase quantity
  @Roles(ROLE.VENDOR)
  @UseGuards(JwtGuard, RolesGuard)
  increaseQuantity(
    @Param('product_id', ParseIntPipe) product_id: number,
    @GetUser('user_id') user_id: number,
    @Body() quantity: QuantityDto,
  ) {
    return this.productService.changeQuantity(product_id, user_id, quantity);
  }
  @Get('vendor')
  @Roles(ROLE.VENDOR, ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  readMyProducts(
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.productService.readMyProducts(page, limit);
  }
  @Patch('activate/:product_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  activateProduct(@Param('product_id', ParseIntPipe) product_id: number) {
    //toggle
    return this.productService.activateProduct(product_id);
  }
  @Patch('suspend/:product_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  suspendProduct(@Param('product_id', ParseIntPipe) product_id: number) {
    //toggle
    return this.productService.suspendProduct(product_id);
  }
  @Get('vendor-public')
  getVendorProducts(
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
  ) {
    return this.productService.getVendorProducts(page, limit);
  }
  @Get('public')
  search(
    @Query('category_id', new ParseIntPipe({ optional: true }))
    category_id: number | undefined,
    @Query('search') search: string | undefined,
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
  ) {
    return this.productService.search(category_id, search, page, limit);
  }
  @Get(':product_id')
  getProduct(@Param('product_id', ParseIntPipe) product_id: number) {
    return this.productService.getProduct(product_id);
  }
  @Get('number')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  productCount() {
    return this.productService.countProducts();
  }
}
