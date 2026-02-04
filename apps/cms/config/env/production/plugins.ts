export default ({ env }) => {
  const s3Endpoint = env('S3_ENDPOINT');
  const s3BaseUrl = env('S3_BASE_URL');
  const s3RootPath = env('S3_ROOT_PATH');

  const accessKeyId = env('S3_ACCESS_KEY_ID') || env('AWS_ACCESS_KEY_ID');
  const secretAccessKey = env('S3_SECRET_ACCESS_KEY') || env('AWS_SECRET_ACCESS_KEY');
  const sessionToken = env('S3_SESSION_TOKEN') || env('AWS_SESSION_TOKEN');

  const s3Options: {
    region: string;
    params: { Bucket: string };
    endpoint?: string;
    credentials?: {
      accessKeyId: string;
      secretAccessKey: string;
      sessionToken?: string;
    };
  } = {
    region: env('S3_REGION'),
    params: {
      Bucket: env('S3_BUCKET'),
    },
    ...(s3Endpoint ? { endpoint: s3Endpoint } : {}),
  };

  if (accessKeyId && secretAccessKey) {
    s3Options.credentials = {
      accessKeyId,
      secretAccessKey,
      ...(sessionToken ? { sessionToken } : {}),
    };
  }

  return {
    upload: {
      config: {
        provider: 'aws-s3',
        providerOptions: {
          s3Options,
          ...(s3BaseUrl ? { baseUrl: s3BaseUrl } : {}),
          ...(s3RootPath ? { rootPath: s3RootPath } : {}),
        },
        actionOptions: {
          upload: {},
          uploadStream: {},
          delete: {},
        },
      },
    },
  };
};
