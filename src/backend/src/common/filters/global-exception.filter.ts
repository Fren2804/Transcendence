import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { AppException } from '../exceptions/app.exception';
import { ErrorCode } from '../exceptions/error-code.enum';

/**
 * Global exception filter that standardizes error responses
 * Handles both AppException and NestJS built-in exceptions
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof AppException) {
      // Handle custom AppException
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      this.logger.error(
        `[${exception.code}] ${(exceptionResponse as any).message}`,
        exception,
      );

      return response.status(status).json(exceptionResponse);
    }

    if (exception instanceof HttpException) {
      // Handle NestJS built-in HttpExceptions
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (status == 404)
      {
        this.logger.error(
        `[HTTP Exception] Status: ${status} - Cannot GET ${ctx.getRequest().url}`
      );
      }
      else
      {
        this.logger.error(
        `[HTTP Exception] Status: ${status}`,
        exception,
      );        
      }


      return response.status(status).json({
        statusCode: status,
        code: this.getErrorCodeFromStatus(status),
        message: this.getMessageFromException(exception),
        timestamp: new Date().toISOString(),
      });
    }

    // Handle unknown errors
    this.logger.error('Unexpected error', exception);

    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'An internal server error occurred',
      timestamp: new Date().toISOString(),
    });
  }

  private getErrorCodeFromStatus(status: number): string {
    const codeMap: Record<number, string> = {
      400: ErrorCode.INVALID_INPUT,
      401: ErrorCode.UNAUTHORIZED,
      403: ErrorCode.FORBIDDEN,
      404: ErrorCode.SONG_NOT_FOUND, // Generic fallback for 404
      429: ErrorCode.TOO_MANY_REQUESTS,
      409: ErrorCode.PLAYLIST_ALREADY_EXISTS,
      500: ErrorCode.INTERNAL_SERVER_ERROR,
    };
    return codeMap[status] || ErrorCode.INTERNAL_SERVER_ERROR;
  }

  private getMessageFromException(exception: HttpException): string {
    const response = exception.getResponse();
    if (typeof response === 'object' && 'message' in response) {
      const message = (response as any).message;
      return Array.isArray(message) ? message.join(', ') : message;
    }
    return exception.message;
  }
}
