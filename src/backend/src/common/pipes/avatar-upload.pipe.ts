import {
  ArgumentMetadata,
  HttpStatus,
  Injectable,
  ParseFilePipeBuilder,
  PipeTransform,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AvatarUploadPipe implements PipeTransform {
  private readonly pipe: PipeTransform;

  constructor(private readonly config: ConfigService) {
    const maxImgMb = this.config.get<number>('MAX_IMG_MB');
    const maxBytes =
      (Number.isFinite(maxImgMb) && maxImgMb ? maxImgMb : 5) * 1024 * 1024;

    this.pipe = new ParseFilePipeBuilder()
      .addFileTypeValidator({
        fileType: /(image\/(jpeg|png|webp|gif))/,
        fallbackToMimetype: true,
      })
      .addMaxSizeValidator({
        maxSize: maxBytes,
      })
      .build({
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        fileIsRequired: false,
      });
  }

  transform(value: Express.Multer.File, metadata: ArgumentMetadata) {
    return this.pipe.transform(value, metadata);
  }
}
