import { Injectable } from '@nestjs/common';
import mongoose from 'mongoose';
import { createResponse } from './response';
import * as statusCode from 'src/helpers/response.statuscode.json';

@Injectable()
export class JoiValidation {
  async validateObjectId(id: string) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  async validateRequest(schema: any, data: any) {
    const { error } = schema.validate(data, {
      abortEarly: false,
    });

    if (error) {
      const errorMessage = error.details[0].message;
      return createResponse(errorMessage.replaceAll('"', ''), null, statusCode.BAD_REQUEST);
    }

    return 'true';
  }
}
