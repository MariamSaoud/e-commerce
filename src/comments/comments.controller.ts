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
import { GetUser } from '../auth/decorators/getUser.decorator.js';
import { CommentsService } from './comments.service.js';
import { AddComment, EditComment } from './dto/commentClass.dto.js';

@Controller('comments')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}
  @Post(':product_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  addComment(
    @GetUser('user_id') user_id: number,
    @Param('product_id', ParseIntPipe) product_id: number,
    @Body() comment: AddComment,
  ) {
    return this.commentsService.addComment(
      user_id,
      comment.comment,
      product_id,
    );
  }
  @Patch(':comment_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  editComment(
    @GetUser('user_id') user_id: number,
    @Param('comment_id', ParseIntPipe) comment_id: number,
    @Body() comment: EditComment,
  ) {
    return this.commentsService.editComment(
      user_id,
      comment_id,
      comment.comment,
    );
  }
  @Delete(':comment_id')
  @Roles(ROLE.USER)
  @UseGuards(JwtGuard, RolesGuard)
  deleteComment(
    @GetUser('user_id') user_id: number,
    @Param('comment_id', ParseIntPipe) comment_id: number,
  ) {
    return this.commentsService.deleteComment(user_id, comment_id);
  }
  @Get(':product_id')
  @UseGuards(JwtGuard)
  showCommentsForSpecificProduct(
    @Param('product_id', ParseIntPipe) product_id: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('page', ParseIntPipe) page: number,
  ) {
    return this.commentsService.showCommentsForSpecificProduct(
      product_id,
      page,
      limit,
    );
  }
}
