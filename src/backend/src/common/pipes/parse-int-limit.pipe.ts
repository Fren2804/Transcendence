import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseIntLimitPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const val = parseInt(value, 10);

    if (isNaN(val)) {
      throw new BadRequestException(
        'Validation failed (numeric string is expected)',
      );
    }

    // PostgreSQL integer limit: 2,147,483,647
    if (val > 2147483647) {
      throw new BadRequestException('ID is too large (max 2147483647)');
    }

    return val;
  }
}
