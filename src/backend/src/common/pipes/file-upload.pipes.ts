import {
  ParseFilePipeBuilder,
  HttpStatus,
  PipeTransform,
} from '@nestjs/common';



export const ImageUploadPipe = new ParseFilePipeBuilder()
  .addFileTypeValidator({
    fileType: /(image\/(jpeg|png|webp|gif))/,
    fallbackToMimetype: true,
  })
  .addMaxSizeValidator({
    maxSize: 5 * 1024 * 1024, // 5 Mo
  })
  .build({
    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
  });

export const OptionalImageUploadPipe = new ParseFilePipeBuilder()
  .addFileTypeValidator({
    fileType: /(image\/(jpeg|png|webp|gif))/,
    fallbackToMimetype: true,
  })
  .addMaxSizeValidator({
    maxSize: 5 * 1024 * 1024,
  })
  .build({
    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    fileIsRequired: false,
  });





export const AudioUploadPipe = new ParseFilePipeBuilder()
  .addFileTypeValidator({
    fileType: /(audio\/(mpeg|wav|mp3|flac|x-flac|aac|x-aac))/,
    fallbackToMimetype: true,
  })
  .addMaxSizeValidator({
    maxSize: 50 * 1024 * 1024, // 50 Mo
  })
  .build({
    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
  });

type SongUploadFiles = {
  track?: UploadedMediaFile[];
  cover?: UploadedMediaFile[];
};

type UploadedMediaFile = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination?: string;
  filename?: string;
  path?: string;
  buffer: Buffer;
};



export const MixedMediaUploadPipe: PipeTransform = {
  async transform(files: SongUploadFiles) {
    if (!files) return files;

    const track = files.track?.[0];
    const cover = files.cover?.[0];

    if (track) {
      await AudioUploadPipe.transform(track);
    }

    if (cover) {
      await ImageUploadPipe.transform(cover);
    }

    return files;
  },
};
