import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Extracts the user ID from the current HTTP request context.
 * This decorator assumes that the authentication middleware (e.g., JWT guard) has already
 * I just don't understand yet how it is working... need to read more DOC.
 */
export const UserId = createParamDecorator(
  (data: any, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.userId;
  },
);
