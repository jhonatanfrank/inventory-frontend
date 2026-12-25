import { HttpErrorResponse } from '@angular/common/http';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getHttpErrorMessage(
  error: unknown,
  httpFallback: string,
  unexpectedFallback: string,
): string {
  if (!(error instanceof HttpErrorResponse)) {
    return unexpectedFallback;
  }

  const body = isRecord(error.error) ? error.error : null;
  const validationErrors = body?.['errors'];
  if (isRecord(validationErrors)) {
    for (const messages of Object.values(validationErrors)) {
      if (typeof messages === 'string') {
        return messages;
      }

      if (Array.isArray(messages)) {
        const firstMessage = messages.find(
          (message): message is string => typeof message === 'string',
        );

        if (firstMessage) {
          return firstMessage;
        }
      }
    }
  }

  const message = body?.['message'];
  return typeof message === 'string' && message.trim() ? message : httpFallback;
}
