import * as AWS from 'aws-sdk';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService();

export const uploadImage = async (file: any, bucketName: any, fileName: any, contentType: any) => {
  const s3bucket = new AWS.S3({
    signatureVersion: 'v4',
    accessKeyId: configService.get('AWS_ACCESS_KEY_ID'),
    secretAccessKey: configService.get('AWS_SECRET_ACCESS_KEY'),
    region: 'eu-central-1',
  });
  const s3Params = {
    Bucket: configService.get('S3_BUCKET_NAME'),
    Key: `${bucketName}/${fileName}`,
    ContentType: contentType,
    Body: file.buffer,
    ACL: 'public-read',
  };

  return s3bucket
    .upload(s3Params)
    .promise()
    .then(data => ({ status: true, data }))
    .catch(err => ({ status: false, error: err.message }));
};

export const deleteImage = async (imageName: string) => {
  const s3bucket = new AWS.S3({
    signatureVersion: 'v4',
    accessKeyId: configService.get('AWS_ACCESS_KEY_ID'),
    secretAccessKey: configService.get('AWS_SECRET_ACCESS_KEY'),
    region: 'eu-central-1',
  });

  const s3Params = {
    Bucket: configService.get('S3_BUCKET_NAME'),
    Key: imageName,
  };

  return await s3bucket
    .deleteObject(s3Params)
    .promise()
    .then(() => ({ status: true }))
    .catch(err => ({ status: false, error: err.message }));
};

export const uploadCode = async (
  mainImage: { originalname: string; mimetype: any },
  bucketFolder: any,
) => {
  const refExt =
    mainImage.originalname?.substring(
      mainImage.originalname.lastIndexOf('.') + 1,
      mainImage.originalname.length,
    ) || '';

  const filename = `${new Date().getTime()}.${refExt}`;
  let imageName = '';

  try {
    const uploadRes = await uploadImage(mainImage, bucketFolder, filename, mainImage.mimetype);
    if (uploadRes.status) {
      imageName = `${bucketFolder}/${filename}`;
    }
  } catch (err) {
    console.log(err);
    imageName = '';
  }

  return imageName;
};

export const deleteCode = async (imageName: string) => {
  try {
    const deleteRes = await deleteImage(imageName);
    return deleteRes.status;
  } catch {
    return false;
  }
};
