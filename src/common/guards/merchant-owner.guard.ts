import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';

/** Use after AuthGuard('jwt'): the merchant in the URL must be the caller. */
@Injectable()
export class MerchantOwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: { id?: string } }>();
    const merchantId = request.params.merchantId ?? request.params.id;

    if (!request.user?.id || request.user.id !== merchantId) {
      throw new ForbiddenException('You can only access your own merchant');
    }
    return true;
  }
}
