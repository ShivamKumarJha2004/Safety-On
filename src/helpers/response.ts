import { Logger } from '@nestjs/common';
import * as StatusCode from './response.statuscode.json';
import { Response } from 'express';

export interface ResponseOptions {
  status: boolean;
  message: string;
  statusCode: number;
  data?: any;
  err?: any;
}

export const createResponse = (
  status: boolean,
  message: string,
  statusCode: number,
  data: any = null,
) => {
  return {
    status,
    message,
    statusCode,
    data,
  };
};

export const respond = async (
  res: Response,
  { status, message, statusCode, data, err }: ResponseOptions,
) => {
  const defaultMessage = status ? 'Query was successful' : 'Something went wrong';

  const logMessage = message || defaultMessage;

  if (err) Logger.error(err);

  Logger.log(`${logMessage}`, status ? 'info' : 'error');

  const responsePayload = {
    status,
    message: message || defaultMessage,
    ...(data && { data }),
  };

  return res.status(statusCode).json(responsePayload);
};

export const respondSuccess = (
  res: Response,
  message: string,
  statusCode: number = StatusCode.OK,
  data: any = null,
) => {
  return respond(res, { status: true, message, statusCode, data });
};

export const respondFailure = (
  res: Response,
  message: string,
  statusCode: number = StatusCode.NOT_FOUND,
  data: any = null,
) => {
  Logger.warn(`${message}`);
  return respond(res, { status: false, message, statusCode, data });
};

export const respondError = (message: string, statusCode: number = StatusCode.BAD_REQUEST) => {
  try {
    const error: any = new Error(message);
    error.status = statusCode;
    Logger.error(message);
    return error;
  } catch (err) {
    console.log(err);
  }
};

export const validationError = (message: string) => {
  return module.exports.createResponse(false, message, StatusCode.BAD_REQUEST, '');
};

export const urlNotFound = () => {
  const message = 'URL not found, please check the documentation';
  Logger.warn(message);
  const error: any = new Error(message);
  error.status = StatusCode.NOT_FOUND;
  return error;
};

export const getMessageFromValidationError = (error: any) =>
  error.details[0].message.replace(/"/g, '');

export const handleValidationError = (res: Response, error: any) => {
  const validationMessage = getMessageFromValidationError(error);
  const response = validationError(validationMessage);
  return respond(res, { ...response, message: response.message });
};

export const handleServerError = (res: Response, i18n: any) => {
  const responseMessage = createResponse(
    false,
    'Something went wrong',
    StatusCode.INTERNAL_SERVER_ERROR,
    '',
  );
  return respond(res, { ...responseMessage, message: 'Something went wrong' });
};
