import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import { ForbiddenException } from './forbidden-exception';
import * as StatusCode from 'src/helpers/response.statuscode.json';

@Catch(HttpException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (response.headersSent) {
      return;
    }

    let status: HttpStatus;
    if (exception instanceof ForbiddenException) {
      status = HttpStatus.FORBIDDEN;
    } else if (exception.getStatus) {
      status = exception.getStatus();
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    const exceptionResponse = exception.getResponse() as any;
    let errorMessage: string;

    // Handle unauthorized exceptions (token expired or missing)
    if (exception instanceof UnauthorizedException) {
      return response.status(status).json({
        status: false,
        message: 'Unauthorized: Invalid or expired token',
        statusCode: StatusCode.UNAUTHORIZED,
        data: null,
      });
    }

    if (Array.isArray(exceptionResponse.message)) {
      errorMessage = exceptionResponse.message[0] ?? 'Bad Request';
    } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      // Check if exceptionResponse has a message property
      errorMessage = exceptionResponse.message ?? 'An unexpected error occurred';
    } else {
      errorMessage = exceptionResponse ?? 'An unexpected error occurred';
    }

    // Provide a clean response format
    response.status(status).json({
      status: false,
      message: errorMessage,
      statusCode: status,
      data: null,
    });
  }
}
