import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, ObjectCannedACL } from '@aws-sdk/client-s3';
import multerS3 from 'multer-s3';
import multer from 'multer';
import mongoose from 'mongoose';
import { createErrorResponse } from '../utils/response.util';

@Injectable()
export class UploadService {
  private readonly s3: S3Client;
  private readonly bucketName: string;
  maxFileSize: string;

  constructor(private readonly configService: ConfigService) {
    this.s3 = new S3Client({
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
      },
      region: this.configService.get<string>('AWS_REGION'),
    });
    this.bucketName = this.configService.get<string>('S3_BUCKET_NAME');
    this.maxFileSize = this.configService.get<string>('MAXFILESIZE');
  }

  getMulterUpload(folder: string) {
    return multer({
      storage: multerS3({
        s3: this.s3,
        bucket: this.bucketName,
        acl: 'public-read',
        key: (req, file, cb) => {
          const filePath = `${folder}/${Date.now().toString()}-${file.originalname}`;
          cb(null, filePath);
        },
      }),
      limits: { fileSize: Number(this.maxFileSize) },
    }).single('file');
  }

  async uploadFile(file: Express.Multer.File, folder: string): Promise<any> {
    const { originalname, buffer } = file;
    const filePath = `${folder}/${Date.now().toString()}-${originalname}`;
    const params = {
      Bucket: this.bucketName,
      Key: filePath,
      Body: buffer,
      ACL: ObjectCannedACL.public_read,
      ContentType: file.mimetype,
    };

    try {
      const uploadResult = await this.s3.send(new PutObjectCommand(params));
      return uploadResult;
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to upload file');
    }
  }
}

@Injectable()
export class CommonService {
  async validateObjectId(id: string) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  async validateRequest(schema, data) {
    const { error } = schema.validate(data, {
      abortEarly: false,
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      return createErrorResponse('validation error', errorMessage);
    }

    return 'true';
  }
}

@Injectable()
export class MongoDbService {
  async save(model, data) {
    try {
      const save = await model.create(data);
      if (!save) {
        return null;
      }
      return save;
    } catch (err) {
      console.log(err);
      return false;
    }
  }

  async findAllByFieldsWithRange(model, query, limit = 10, skip = 0) {
    try {
      const getAll = await model
        .find(query)
        .limit(Number(limit))
        .skip(Number(skip) - 1)
        .exec();
      if (!getAll) {
        return null;
      }
      return getAll;
    } catch (err) {
      console.error(err);
      return err;
    }
  }

  async countData(model, query) {
    try {
      const count = await model.find(query).count();
      if (!count) {
        return null;
      }
      return count;
    } catch (err) {
      console.error(err);
      return err;
    }
  }

  async updateByFields(model, query, data) {
    console.log(model);
    try {
      const update = await model.findOneAndUpdate(query, data, {
        returnOriginal: false,
        upsert: true,
        new: true,
      });
      if (!update) {
        return null;
      }
      return update;
    } catch (err) {
      console.log(err);
      return err;
    }
  }

  async findOneByFields(model, query) {
    try {
      const find = await model.findOne(query).exec();
      if (!find) {
        return null;
      }
      return find;
    } catch (err) {
      console.error(err);
      return false;
    }
  }
}
