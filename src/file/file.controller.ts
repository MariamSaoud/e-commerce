import {
  Controller,
  Injectable,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileService } from './file.service.js';
Injectable();
@Controller('file')
export class FileController {
  constructor(private fileService: FileService) {}
  @Post('upload/:product_id')
  @UseInterceptors(FileInterceptor('file')) //the first argument is the field name the second argument is the multer options we can override what we write in app module
  uploadFile(
    @Param('product_id', ParseIntPipe) product_id: number,
    @UploadedFile()
    file: Express.Multer.File,
  ) {
    return this.fileService.uploadFile(file, product_id);
  }
}
