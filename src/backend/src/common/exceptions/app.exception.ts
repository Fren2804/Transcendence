import { HttpException, HttpStatus } from '@nestjs/common';
import {
  ErrorCode,
  ERROR_CODE_TO_MESSAGE,
  ERROR_CODE_TO_STATUS,
} from './error-code.enum';

/**
 * Custom application exception that standardizes error responses
 * All application errors should throw this exception
 */
export class AppException extends HttpException {
  readonly code: ErrorCode;
  readonly details?: any;

  constructor(
    code: ErrorCode,
    statusCode?: HttpStatus,
    message?: string,
    details?: any,
  ) {
    const finalStatusCode = statusCode ?? ERROR_CODE_TO_STATUS[code];
    const finalMessage = message ?? ERROR_CODE_TO_MESSAGE[code];

    super(
      {
        statusCode: finalStatusCode,
        code,
        message: finalMessage,
        details,
        timestamp: new Date().toISOString(),
      },
      finalStatusCode,
    );

    this.code = code;
    this.details = details;
  }
}
