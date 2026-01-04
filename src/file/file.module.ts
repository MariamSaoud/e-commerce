import { Module, UnprocessableEntityException } from '@nestjs/common';
import { FileController } from './file.controller.js';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { FileService } from './file.service.js';
@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now();
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: 1000 * 1024,
      },
      fileFilter: (req, file, callback) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
          return callback(
            new UnprocessableEntityException('Only image files are allowed!'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  ],
  providers: [FileService],
  controllers: [FileController],
})
export class FileModule {}
