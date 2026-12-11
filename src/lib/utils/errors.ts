import type { AppErrorCode } from '@/types';

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string, cause?: unknown) {
    super(message, { cause });
    this.name = 'AppError';
    this.code = code;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function toAppError(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred.',
): AppError {
  if (isAppError(error)) {
    return error;
  }
  if (error instanceof Error) {
    if (
      error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      error.message.toLowerCase().includes('quota')
    ) {
      return new AppError(
        'STORAGE_QUOTA_EXCEEDED',
        'Browser storage quota exceeded. Export a backup and clear space.',
        error,
      );
    }
    return new AppError('UNEXPECTED_ERROR', error.message || fallbackMessage, error);
  }
  return new AppError('UNEXPECTED_ERROR', fallbackMessage, error);
}

export function getUserErrorMessage(error: unknown, fallbackMessage?: string): string {
  return toAppError(error, fallbackMessage).message;
}
