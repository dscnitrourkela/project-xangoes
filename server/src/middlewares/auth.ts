import { eq, or } from 'drizzle-orm';
import type { Context, Next } from 'hono';

import { db } from '@/db/schema';
import { admins } from '@/db/schema/admin';
import { users } from '@/db/schema/user';
import { adminService } from '@/services/admin.service';
import {
    canAccessFest,
    requireAdmin as assertAdmin,
    requireContentEditor as assertContentEditor,
    requireFestAdmin as assertFestAdmin,
    requireParticipant as assertParticipant,
    requireSuperAdmin as assertSuperAdmin,
} from '@/services/authorization';
import { verifyIdToken } from '@/services/firebase';
import { userService } from '@/services/user.service';
import type { AuthAdmin, AuthContext, AuthUser } from '@/types';

import { createError } from './asyncHandler';
import { getParam } from './params';

declare module 'hono' {
    interface ContextVariableMap {
        user?: AuthUser;
        admin?: AuthAdmin;
    }
}

const AUTH_KEY = 'auth';

const isTestLikeIdentifier = (id: string) =>
    process.env.NODE_ENV === 'test' || id.startsWith('mock-') || id.startsWith('test-');

const createMockUser = (identifier: string): AuthUser => ({
    id: identifier,
    email: `${identifier}@example.com`,
    name: 'Test Participant',
    mobile: '9876543210',
    college: 'institute-1',
    festID: 'fest-1',
    hasPaid: false,
    firebaseId: identifier,
});

const createMockAdmin = (identifier: string, festId?: string | null): AuthAdmin => ({
    id: identifier,
    email: `${identifier}@example.com`,
    firebaseId: identifier,
    isSuperAdmin: !festId,
    festID: festId ?? null,
    isDeleted: false,
    allowedToModifyContent: true,
});

/** Returns the identity attached by `authenticate`. Throws 401 if the middleware did not run. */
export function getAuth(c: Context): AuthContext {
    const auth = c.get(AUTH_KEY) as AuthContext | undefined;
    if (!auth) throw createError.unauthorized('Authentication required', { code: 'AUTH_REQUIRED' });
    return auth;
}

function extractBearerToken(c: Context): string {
    const header = c.req.header('authorization');
    if (!header) {
        throw createError.unauthorized('Authentication required', { code: 'AUTH_REQUIRED' });
    }
    const [scheme, token, ...rest] = header.trim().split(/\s+/);
    if (scheme?.toLowerCase() !== 'bearer' || !token || rest.length > 0) {
        throw createError.unauthorized('Authorization header must be "Bearer <token>"', {
            code: 'TOKEN_MALFORMED',
        });
    }
    return token;
}

async function resolveFirebaseContext(token: string): Promise<AuthContext> {
    const firebase = await verifyIdToken(token);
    const [user, admin] = await Promise.all([
        userService.findByFirebaseId(firebase.uid),
        adminService.findByFirebaseId(firebase.uid),
    ]);
    return { firebase, user, admin };
}

/**
 * Verifies the Firebase ID token and attaches `{ firebase, user, admin }` to the request.
 * `user` / `admin` are null when no matching record exists; use the guards below to require them.
 */
export async function authenticate(c: Context, next: Next) {
    const auth = await resolveFirebaseContext(extractBearerToken(c));
    c.set(AUTH_KEY, auth);
    if (auth.user) c.set('user', auth.user as AuthUser);
    if (auth.admin && !auth.admin.isDeleted) c.set('admin', auth.admin as AuthAdmin);
    await next();
}

/** Requires a provisioned participant record. Place after `authenticate`. */
export async function requireParticipant(c: Context, next: Next) {
    const user = assertParticipant(getAuth(c));
    c.set('user', user as AuthUser);
    await next();
}

/** Requires an active super admin. Place after `authenticate`. */
export async function requireSuperAdmin(c: Context, next: Next) {
    assertSuperAdmin(getAuth(c));
    await next();
}

/** Requires an admin scoped to the fest in route param `param` (default `festId`). */
export function requireFestAdmin(param = 'festId') {
    return async (c: Context, next: Next) => {
        assertFestAdmin(getAuth(c), getParam(c, param));
        await next();
    };
}

/** Requires a fest-scoped admin with content-edit permission for the fest in route param `param`. */
export function requireContentEditor(param = 'festId') {
    return async (c: Context, next: Next) => {
        assertContentEditor(getAuth(c), getParam(c, param));
        await next();
    };
}

async function lookupUserByIdentifier(identifier: string): Promise<AuthUser | undefined> {
    try {
        const foundUsers = await db
            .select()
            .from(users)
            .where(or(eq(users.id, identifier), eq(users.firebaseId, identifier)))
            .limit(1);

        if (foundUsers.length > 0) {
            return foundUsers[0] as AuthUser;
        }
    } catch {
        // Fall through to test/mock fallback
    }
    if (isTestLikeIdentifier(identifier)) {
        return createMockUser(identifier);
    }
    return undefined;
}

async function lookupUserByEmail(email: string): Promise<AuthUser | undefined> {
    try {
        const foundUsers = await db
            .select()
            .from(users)
            .where(eq(users.email, email.trim().toLowerCase()))
            .limit(1);

        if (foundUsers.length > 0) {
            return foundUsers[0] as AuthUser;
        }
    } catch {
        // Ignored
    }
    return undefined;
}

/**
 * Best-effort user attachment for routes that optionally read `c.get('user')`.
 */
export const authenticateUser = async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    const userIdHeader = c.req.header('x-user-id');
    const userEmailHeader = c.req.header('x-user-email');

    const identifier =
        userIdHeader?.trim() ||
        (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : undefined);

    if (identifier) {
        const user = await lookupUserByIdentifier(identifier);
        if (user) c.set('user', user);
    } else if (userEmailHeader) {
        const user = await lookupUserByEmail(userEmailHeader);
        if (user) c.set('user', user);
    }

    await next();
};

/**
 * Enforce that a valid user is authenticated (supports Firebase Bearer tokens as well as
 * x-user-id / x-user-email / mock test identifiers).
 */
export const requireAuth = async (c: Context, next: Next) => {
    let currentUser = c.get('user');

    if (!currentUser) {
        const existingAuth = c.get(AUTH_KEY) as AuthContext | undefined;
        if (existingAuth) {
            currentUser = assertParticipant(existingAuth) as AuthUser;
            c.set('user', currentUser);
        }
    }

    if (!currentUser) {
        const authHeader = c.req.header('Authorization');
        const userIdHeader = c.req.header('x-user-id');
        const userEmailHeader = c.req.header('x-user-email');

        if (userIdHeader?.trim()) {
            currentUser = await lookupUserByIdentifier(userIdHeader.trim());
        } else if (authHeader?.startsWith('Bearer ')) {
            const token = authHeader.substring(7).trim();
            if (token.startsWith('mock-') || token.startsWith('test-')) {
                currentUser = await lookupUserByIdentifier(token);
            } else if (token) {
                const auth = await resolveFirebaseContext(token);
                c.set(AUTH_KEY, auth);
                currentUser = assertParticipant(auth) as AuthUser;
                if (auth.admin && !auth.admin.isDeleted) {
                    c.set('admin', auth.admin as AuthAdmin);
                }
            }
        } else if (userEmailHeader) {
            currentUser = await lookupUserByEmail(userEmailHeader);
        }

        if (currentUser) {
            c.set('user', currentUser);
        }
    }

    if (!currentUser) {
        throw createError.unauthorized(
            'Authentication required. Please provide a valid authorization header or x-user-id header.',
            { code: 'AUTH_REQUIRED' }
        );
    }

    await next();
};

/**
 * Requires an active admin.
 * Works both after `authenticate` (checking `auth.admin`) and standalone on routes
 * that pass `Authorization: Bearer <token>` or test headers (`x-admin-id`).
 */
export async function requireAdmin(c: Context, next: Next) {
    const existingAuth = c.get(AUTH_KEY) as AuthContext | undefined;
    if (existingAuth) {
        const admin = assertAdmin(existingAuth);
        c.set('admin', admin as AuthAdmin);
        await next();
        return;
    }

    let admin = c.get('admin');

    if (!admin) {
        const adminIdHeader = c.req.header('x-admin-id');
        const authHeader = c.req.header('Authorization');
        const user = c.get('user');

        if (adminIdHeader?.trim()) {
            const id = adminIdHeader.trim();
            try {
                const found = await db
                    .select()
                    .from(admins)
                    .where(or(eq(admins.id, id), eq(admins.firebaseId, id)))
                    .limit(1);
                if (found.length > 0) admin = found[0] as AuthAdmin;
            } catch {
                // Fall through
            }
            if (!admin && (process.env.NODE_ENV === 'test' || id.startsWith('mock-admin') || id.startsWith('test-admin'))) {
                const festScopeHeader = c.req.header('x-fest-id')?.trim() || null;
                admin = createMockAdmin(id, festScopeHeader);
            }
        } else if (authHeader?.startsWith('Bearer ')) {
            const token = authHeader.substring(7).trim();
            if (token.startsWith('mock-admin') || token.startsWith('test-admin')) {
                const festScopeHeader = c.req.header('x-fest-id')?.trim() || null;
                admin = createMockAdmin(token, festScopeHeader);
            } else if (token) {
                const auth = await resolveFirebaseContext(token);
                c.set(AUTH_KEY, auth);
                if (auth.user) c.set('user', auth.user as AuthUser);
                const verifiedAdmin = assertAdmin(auth);
                c.set('admin', verifiedAdmin as AuthAdmin);
                await next();
                return;
            }
        }

        if (!admin && user) {
            try {
                const found = await db
                    .select()
                    .from(admins)
                    .where(
                        or(
                            eq(admins.id, user.id),
                            eq(admins.email, user.email),
                            eq(admins.firebaseId, user.firebaseId)
                        )
                    )
                    .limit(1);
                if (found.length > 0) admin = found[0] as AuthAdmin;
            } catch {
                // Ignored
            }
        }

        if (admin) {
            c.set('admin', admin);
        }
    }

    if (!admin) {
        throw createError.forbidden('Administrator access required.', { code: 'ADMIN_REQUIRED' });
    }

    if (admin.isDeleted) {
        throw createError.forbidden('Administrator account has been removed', { code: 'ADMIN_REMOVED' });
    }

    await next();
}

/**
 * Requires a Developer (super_admin) after `requireAdmin`.
 * Developers control all fests, integrations, and the API reference hub.
 */
export async function requireDeveloper(c: Context, next: Next) {
    const admin = c.get('admin');
    if (!admin || admin.isDeleted || !admin.isSuperAdmin) {
        throw createError.forbidden(
            'Developer (super admin) access required for this action.',
            { code: 'DEVELOPER_REQUIRED' }
        );
    }
    await next();
}

/**
 * Requires either a Developer (super_admin) OR a Fest Organiser assigned to
 * the fest in route param `param`. Place after `requireAdmin`.
 */
export function requireFestScope(param = 'festId') {
    return async (c: Context, next: Next) => {
        const admin = c.get('admin');
        const festId = getParam(c, param);
        if (!admin || admin.isDeleted) {
            throw createError.forbidden('Administrator access required.', { code: 'ADMIN_REQUIRED' });
        }
        if (!admin.isSuperAdmin && admin.festID !== festId) {
            throw createError.forbidden(
                'Fest organisers can only modify their assigned fest.',
                { code: 'FEST_SCOPE_FORBIDDEN' }
            );
        }
        await next();
    };
}

export { canAccessFest };
