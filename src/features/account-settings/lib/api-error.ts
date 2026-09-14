export interface AccountSettingsFieldError {
  path: string;
  message: string;
}

export class AccountSettingsApiError extends Error {
  code: number;
  errors?: AccountSettingsFieldError[];

  constructor(message: string, code: number, errors?: AccountSettingsFieldError[]) {
    super(message);
    this.name = 'AccountSettingsApiError';
    this.code = code;
    this.errors = errors;
  }

  static fromApiResponse(response: IErrorResponse): AccountSettingsApiError {
    return new AccountSettingsApiError(
      response.message || 'Something went wrong',
      response.code,
      response?.errors?.length ? (response.errors as AccountSettingsFieldError[]) : undefined
    );
  }
}

export function isAccountSettingsApiError(
  error: unknown
): error is AccountSettingsApiError {
  return error instanceof AccountSettingsApiError;
}