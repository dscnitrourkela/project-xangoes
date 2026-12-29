import { auth } from "./firebase";
import { getStoredItem } from "./storage";
import type { ApiResponse, PaginatedResponse, User } from "@/types/api";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export interface FestDTO {
    id: string;
    name: string;
    tagline: string | null;
    logo: string | null;
    description: string | null;
    startDate: string;
    endDate: string;
    status: "ACTIVE" | "DRAFT" | "EXPIRED";
    registrationFee: number | null;
    collegeStatus: "BLACKLISTED" | "ALLOWED" | "OTHER";
    society: string[] | null;
}

export interface ClubDTO {
    id: string;
    name: string;
    subType: "TECHNICAL" | "CULTURAL" | "SPORTS" | "HACKATHON" | "LITERARY" | "FMS";
    description: string | null;
    logo: string | null;
}

export interface EventDTO {
    id: string;
    name: string;
    subHeading: string | null;
    prizeMoney: unknown;
    type: string | null;
    description: string;
    poster: string;
    rules: string[];
    location: string | null;
    startDate: string;
    endDate: string | null;
    clubId: string | null;
    contact: string[];
    pocID: string[];
    weekly: boolean | null;
    repeatDay: string | null;
    priority: number | null;
    status: "ACTIVE" | "DRAFT" | "EXPIRED";
}

export interface InstituteDTO {
    id: string;
    name: string;
    description: string;
    address: string;
    logo: string | null;
    collegeStatus: "BLACKLISTED" | "ALLOWED" | "OTHER" | null;
}

export interface RegistrationDTO {
    id: string;
    eventID: string;
    userID: string;
    teamID: string | null;
    status: string;
    cancellationReason: string | null;
    createdAt: string;
    event?: EventDTO;
    team?: TeamDTO | null;
}

export interface TeamDTO {
    id: string;
    name: string;
    teamLead: string;
    members: string[] | null;
    festID: string | null;
    clubID: string | null;
    eventID: string | null;
    createdAt: string;
}

export interface TeamInvitationDTO {
    id: string;
    teamID: string;
    userID: string;
    invitedBy: string;
    type: "INVITATION" | "JOIN_REQUEST";
    status: "PENDING" | "ACCEPTED" | "REJECTED";
    message: string | null;
    createdAt: string;
    team?: TeamDTO;
}

export interface TransactionDTO {
    id: string;
    amount: number;
    userID: string;
    transactionID: string | null;
    type: "REGISTRATION" | "MERCH" | "EVENT";
    festID: string | null;
    screenshot: string | null;
    comment: string | null;
    status: string;
    isVerified: boolean;
    rejectionReason: string | null;
    createdAt: string;
}

export interface NotificationDTO {
    id: string;
    userID: string;
    title: string;
    message: string;
    type: "REGISTRATION" | "TEAM_INVITE" | "PAYMENT" | "EVENT" | "SYSTEM";
    isRead: boolean;
    link: string | null;
    createdAt: string;
}

export interface AdminSummaryDTO {
    fests: { total: number; active: number };
    events: { total: number; active: number };
    clubs: { total: number };
    registrations: { total: number; confirmed: number };
    teams: { total: number };
    transactions: {
        verified: number;
        pending: number;
        total: number;
        verifiedRevenue: number;
    };
}

export interface SponsorDTO {
    id: string;
    festID: string;
    name: string;
    subtitle: string | null;
    role: string | null;
    logo: string | null;
    website: string | null;
    tier: "PLATINUM" | "GOLD" | "PARTNER";
    size: "lg" | "md" | "sm";
    priority: number;
}

export interface AdminRecordDTO {
    id: string;
    email: string;
    firebaseId: string;
    isSuperAdmin: boolean;
    festID: string | null;
    isDeleted: boolean;
    allowedToModifyContent: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface AdminRegistrationRowDTO {
    id: string;
    status: string;
    createdAt: string;
    eventID: string;
    eventName: string | null;
    userID: string;
    studentName: string | null;
    studentEmail: string | null;
    rollNumber: string | null;
    college: string | null;
    hasPaid: boolean | null;
    teamID: string | null;
    teamName: string | null;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
    const headers: Record<string, string> = {};
    try {
        const firebaseToken = await auth?.currentUser?.getIdToken();
        if (firebaseToken) {
            headers["Authorization"] = `Bearer ${firebaseToken}`;
            return headers;
        }
    } catch {
        // Firebase not initialized in dev/local mode
    }

    const storedUserRaw = getStoredItem("xangoes_auth_user");
    if (storedUserRaw) {
        try {
            const parsed = JSON.parse(storedUserRaw) as User;
            const userId = parsed.id?.startsWith("mock-") ? parsed.id : `mock-${parsed.id}`;
            headers["Authorization"] = `Bearer ${userId}`;
            headers["x-user-id"] = userId;
            if (parsed.role === "admin" || parsed.role === "super_admin") {
                headers["x-admin-id"] = `mock-admin-${parsed.id}`;
            }
        } catch {
            // ignore
        }
    }

    return headers;
}

async function request<T>(
    path: string,
    options: RequestInit & { params?: Record<string, string | number | boolean | undefined> } = {}
): Promise<T> {
    const { params, headers: customHeaders, ...init } = options;
    let url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

    if (params) {
        const sp = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) {
            if (v !== undefined && v !== null && v !== "") {
                sp.set(k, String(v));
            }
        }
        const qs = sp.toString();
        if (qs) url += `?${qs}`;
    }

    const authHeaders = await getAuthHeaders();
    const res = await fetch(url, {
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...authHeaders,
            ...(customHeaders as Record<string, string>),
        },
    });

    const json = (await res.json().catch(() => ({}))) as ApiResponse<T> &
        PaginatedResponse<unknown>;

    if (!res.ok || json.success === false) {
        throw new Error(json.message || `Request failed with status ${res.status}`);
    }

    return json as unknown as T;
}

export const xangoesApi = {
    // Public Catalog
    listFests: (params?: { page?: number; limit?: number; status?: string; search?: string }) =>
        request<PaginatedResponse<FestDTO>>("/fests", { params }),
    getFest: (id: string) => request<ApiResponse<FestDTO>>(`/fests/${id}`),
    createFest: (body: Partial<FestDTO>) =>
        request<ApiResponse<FestDTO>>("/fests", { method: "POST", body: JSON.stringify(body) }),
    updateFest: (id: string, body: Partial<FestDTO>) =>
        request<ApiResponse<FestDTO>>(`/fests/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    updateFestStatus: (id: string, status: FestDTO["status"]) =>
        request<ApiResponse<FestDTO>>(`/fests/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
    deleteFest: (id: string) => request<ApiResponse<void>>(`/fests/${id}`, { method: "DELETE" }),

    listClubs: (params?: { page?: number; limit?: number; subType?: string; search?: string }) =>
        request<PaginatedResponse<ClubDTO>>("/clubs", { params }),
    createClub: (body: Partial<ClubDTO>) =>
        request<ApiResponse<ClubDTO>>("/clubs", { method: "POST", body: JSON.stringify(body) }),
    deleteClub: (id: string) => request<ApiResponse<void>>(`/clubs/${id}`, { method: "DELETE" }),

    listEvents: (params?: {
        page?: number;
        limit?: number;
        status?: string;
        clubId?: string;
        type?: string;
        search?: string;
    }) => request<PaginatedResponse<EventDTO>>("/events", { params }),
    getEvent: (id: string) => request<ApiResponse<EventDTO>>(`/events/${id}`),
    createEvent: (body: Partial<EventDTO>) =>
        request<ApiResponse<EventDTO>>("/events", { method: "POST", body: JSON.stringify(body) }),
    updateEvent: (id: string, body: Partial<EventDTO>) =>
        request<ApiResponse<EventDTO>>(`/events/${id}`, {
            method: "PUT",
            body: JSON.stringify(body),
        }),
    updateEventStatus: (id: string, status: EventDTO["status"]) =>
        request<ApiResponse<EventDTO>>(`/events/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
    deleteEvent: (id: string) => request<ApiResponse<void>>(`/events/${id}`, { method: "DELETE" }),

    listInstitutes: (params?: { page?: number; limit?: number; search?: string }) =>
        request<PaginatedResponse<InstituteDTO>>("/institutes", { params }),
    createInstitute: (body: Partial<InstituteDTO>) =>
        request<ApiResponse<InstituteDTO>>("/institutes", {
            method: "POST",
            body: JSON.stringify(body),
        }),

    // Participant Profile & Status
    getParticipantStatus: () =>
        request<
            ApiResponse<{
                user: User & { hasPaid?: boolean };
                registrations: RegistrationDTO[];
                teams: TeamDTO[];
                transactions: TransactionDTO[];
                summary: {
                    totalRegistrations: number;
                    activeTeamsCount: number;
                    totalTransactions: number;
                    hasVerifiedPayment: boolean;
                };
            }>
        >("/participant/status"),
    updateProfile: (body: {
        name?: string;
        mobile?: string;
        college?: string;
        rollNumber?: string;
        city?: string;
        state?: string;
        gender?: "MALE" | "FEMALE" | "OTHERS";
    }) =>
        request<ApiResponse<User>>("/users/me", {
            method: "PATCH",
            body: JSON.stringify(body),
        }),

    // Registrations
    createRegistration: (body: { eventID: string; teamID?: string; transactionID?: string }) =>
        request<ApiResponse<{ registration: RegistrationDTO; message: string }>>("/registrations", {
            method: "POST",
            body: JSON.stringify(body),
        }),
    cancelRegistration: (id: string, reason?: string) =>
        request<ApiResponse<RegistrationDTO>>(`/registrations/${id}/cancel`, {
            method: "POST",
            body: JSON.stringify({ reason }),
        }),

    // Teams
    createTeam: (body: { name: string; eventID: string; festID?: string; clubID?: string }) =>
        request<ApiResponse<TeamDTO>>("/teams", { method: "POST", body: JSON.stringify(body) }),
    listTeamsByEvent: (eventId: string) =>
        request<ApiResponse<TeamDTO[]>>(`/teams/event/${eventId}`),
    listMyInvitations: () =>
        request<ApiResponse<TeamInvitationDTO[]>>("/teams/invitations/me"),
    inviteToTeam: (teamId: string, targetUserId: string, message?: string) =>
        request<ApiResponse<TeamInvitationDTO>>(`/teams/${teamId}/invite`, {
            method: "POST",
            body: JSON.stringify({ targetUserId, message }),
        }),
    requestToJoinTeam: (teamId: string, message?: string) =>
        request<ApiResponse<TeamInvitationDTO>>(`/teams/${teamId}/join`, {
            method: "POST",
            body: JSON.stringify({ message }),
        }),
    respondToInvitation: (invitationId: string, action: "ACCEPT" | "REJECT") =>
        request<ApiResponse<unknown>>(`/teams/invitations/${invitationId}/respond`, {
            method: "POST",
            body: JSON.stringify({ action }),
        }),
    leaveTeam: (teamId: string) =>
        request<ApiResponse<void>>(`/teams/${teamId}/leave`, { method: "POST" }),

    // Transactions & Payments
    createTransaction: (body: {
        amount: number;
        type: "REGISTRATION" | "MERCH" | "EVENT";
        festID?: string;
        comment?: string;
    }) =>
        request<ApiResponse<TransactionDTO>>("/transactions", {
            method: "POST",
            body: JSON.stringify(body),
        }),
    submitPaymentEvidence: (
        id: string,
        body: { transactionID: string; screenshot: string; comment?: string }
    ) =>
        request<ApiResponse<TransactionDTO>>(`/transactions/${id}/evidence`, {
            method: "POST",
            body: JSON.stringify(body),
        }),
    listMyTransactions: () => request<ApiResponse<TransactionDTO[]>>("/transactions/me"),

    // Notifications
    listMyNotifications: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) =>
        request<
            ApiResponse<{
                items: NotificationDTO[];
                total: number;
                unreadCount: number;
            }>
        >("/notifications/me", { params }),
    markNotificationRead: (id: string) =>
        request<ApiResponse<NotificationDTO>>(`/notifications/${id}/read`, { method: "PATCH" }),
    markAllNotificationsRead: () =>
        request<ApiResponse<{ updated: number }>>("/notifications/read-all", { method: "POST" }),

    // Admin Operations
    getAdminSummary: () => request<ApiResponse<AdminSummaryDTO>>("/admin/summary"),
    listAdminRegistrations: (params?: {
        page?: number;
        limit?: number;
        status?: string;
        search?: string;
    }) => request<PaginatedResponse<AdminRegistrationRowDTO>>("/admin/registrations", { params }),
    listAdminTransactions: (params?: {
        page?: number;
        limit?: number;
        type?: string;
        isVerified?: boolean;
    }) => request<PaginatedResponse<TransactionDTO>>("/admin/transactions", { params }),
    reviewAdminTransaction: (
        id: string,
        body: { action: "APPROVE" | "REJECT"; comment?: string; rejectionReason?: string }
    ) =>
        request<ApiResponse<TransactionDTO>>(`/admin/transactions/${id}/review`, {
            method: "POST",
            body: JSON.stringify(body),
        }),

    // Super Admin Access & Role Management
    listAdmins: () => request<ApiResponse<AdminRecordDTO[]>>("/admins"),
    createAdmin: (body: {
        email: string;
        isSuperAdmin?: boolean;
        festID?: string | null;
        allowedToModifyContent?: boolean;
    }) =>
        request<ApiResponse<AdminRecordDTO>>("/admins", {
            method: "POST",
            body: JSON.stringify(body),
        }),
    updateAdmin: (
        id: string,
        body: {
            isSuperAdmin?: boolean;
            festID?: string | null;
            allowedToModifyContent?: boolean;
        }
    ) =>
        request<ApiResponse<AdminRecordDTO>>(`/admins/${id}`, {
            method: "PATCH",
            body: JSON.stringify(body),
        }),
    deleteAdmin: (id: string) =>
        request<ApiResponse<void>>(`/admins/${id}`, { method: "DELETE" }),

    // Sponsors
    listSponsors: (params?: { festID?: string; tier?: string }) =>
        request<ApiResponse<SponsorDTO[]>>("/sponsors", { params }),
    createSponsor: (body: Partial<SponsorDTO> & { festID: string; name: string }) =>
        request<ApiResponse<SponsorDTO>>("/sponsors", {
            method: "POST",
            body: JSON.stringify(body),
        }),
    updateSponsor: (id: string, body: Partial<SponsorDTO>) =>
        request<ApiResponse<SponsorDTO>>(`/sponsors/${id}`, {
            method: "PUT",
            body: JSON.stringify(body),
        }),
    deleteSponsor: (id: string) =>
        request<ApiResponse<void>>(`/sponsors/${id}`, { method: "DELETE" }),
};
