import { S3Client } from '@aws-sdk/client-s3'
import { env } from './environment'

export const s3Client = new S3Client({
  region: env.AWS_REGION,
  ...(env.S3_ENDPOINT
    ? {
        endpoint: env.S3_ENDPOINT,
        forcePathStyle: true, // Required for MinIO
        credentials: {
          accessKeyId: env.AWS_ACCESS_KEY_ID ?? 'echosoul',
          secretAccessKey: env.AWS_SECRET_ACCESS_KEY ?? 'echosoul_secret',
        },
      }
    : {
        credentials:
          env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
            ? {
                accessKeyId: env.AWS_ACCESS_KEY_ID,
                secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
              }
            : undefined,
      }),
})

export const S3_BUCKET = env.S3_BUCKET_NAME
