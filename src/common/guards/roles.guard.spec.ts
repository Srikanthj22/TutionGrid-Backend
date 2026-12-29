import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../enums';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const createContext = (user: any) =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as any;

  it('allows access when no roles are required', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(createContext(undefined))).toBe(true);
  });

  it('blocks unauthenticated requests on role-protected routes', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Role.TUTOR]) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(() => guard.canActivate(createContext(undefined))).toThrow(ForbiddenException);
  });

  it('blocks TUTOR from accessing ADMIN-only routes', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Role.ADMIN]) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(() => guard.canActivate(createContext({ role: Role.TUTOR }))).toThrow(ForbiddenException);
  });

  it('allows ADMIN on ADMIN-only routes', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Role.ADMIN]) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(createContext({ role: Role.ADMIN }))).toBe(true);
  });

  it('allows TUTOR on TUTOR routes', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Role.TUTOR]) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(createContext({ role: Role.TUTOR }))).toBe(true);
  });
});
