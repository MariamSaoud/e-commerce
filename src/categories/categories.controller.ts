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
import { CategoriesService } from './categories.service.js';
import { updateCategoryDto } from './dto/updateCategory.dto.js';
import { CreateCategoryDto } from './dto/createCategory.dto.js';

@Controller('categories')
export class CategoriesController {
  constructor(private categoryService: CategoriesService) {}
  @Post()
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  addCategory(@Body() category: CreateCategoryDto) {
    return this.categoryService.addCategory(category);
  }
  @Patch(':category_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  updateCategory(
    @Param('category_id', ParseIntPipe) category_id: number,
    @Body() category: updateCategoryDto,
  ) {
    return this.categoryService.updateCategory(category_id, category);
  }
  @Delete(':category_id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtGuard, RolesGuard)
  deleteCategory(@Param('category_id', ParseIntPipe) category_id: number) {
    return this.categoryService.deleteCategory(category_id);
  }
  @Get()
  @UseGuards(JwtGuard)
  getAllCategories(
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.categoryService.getAllCategories(page, limit);
  }
}
