export function createSuccessResponse(data: any = {}, message: string = 'Success') {
  return {
    status: true,
    message,
    data,
  };
}

export function createErrorResponse(error: string = 'Error', error_messages?: string) {
  return {
    status: false,
    error_messages,
    error,
  };
}
