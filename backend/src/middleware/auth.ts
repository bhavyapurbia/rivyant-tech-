import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { IUser, User, UserRole } from '../models/User';
import { ApiError } from '../utils/apiError';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

interface TokenPayload {
  userId: string;
  role: UserRole;
  iat?: number;
}

export const signAuthToken = (user: IUser): string => {
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  );
};

export const authenticate = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      const bearer = req.headers.authorization.slice(7).trim();
      if (bearer && bearer !== 'null' && bearer !== 'undefined') {
        token = bearer;
      }
    }

    if (!token && req.cookies && req.cookies[env.cookieName]) {
      token = req.cookies[env.cookieName];
    }

    if (!token) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new ApiError(401, 'Account no longer exists.');
    }

    if (
      user.passwordChangedAt &&
      typeof decoded.iat === 'number' &&
      decoded.iat * 1000 < user.passwordChangedAt.getTime() - 1000
    ) {
      throw new ApiError(401, 'Password was changed recently. Please log in again.');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof ApiError) {
      next(err);
      return;
    }
    next(new ApiError(401, 'Invalid or expired authentication session.'));
  }
};

export const requireApproved = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    next(new ApiError(401, 'Authentication required.'));
    return;
  }

  if (req.user.accountStatus !== 'approved') {
    const messages: Record<string, string> = {
      pending: 'Your account is currently awaiting approval from the Rivyant administration team.',
      rejected: 'Your registration request was not approved.',
      suspended: 'Your account has been suspended. Please contact the Rivyant administration team.',
    };
    next(new ApiError(403, messages[req.user.accountStatus] || 'Account is not active.'));
    return;
  }

  next();
};

export const authorize = (...roles: UserRole[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }
    if (req.user.accountStatus !== 'approved') {
      next(new ApiError(403, 'Account is not approved or has been suspended.'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action.'));
      return;
    }
    next();
  };
};
