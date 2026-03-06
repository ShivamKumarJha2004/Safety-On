export interface ApiResponse<T> {
  success: boolean;
  message: string;
  statusCode: number;
  data?: T;
}

export const createResponse = <T>(
  success: boolean | string,
  message: string | T,
  statusCode = 200,
  data?: T,
): ApiResponse<T> => {
  // If old signature is used (message, data, statusCode)
  if (typeof success === 'string') {
    return {
      success: true,
      message: success,
      statusCode,
      data: message as T,
    };
  }

  // If new signature is used (success, message, statusCode, data)
  return {
    success,
    message: message as string,
    statusCode,
    data,
  };
};
