import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export interface AuthenticatedUser {
  id: string;
  email: string;
}

function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token;
}

export async function requireUserFromRequest(request: Request): Promise<AuthenticatedUser> {
  const token = getBearerToken(request);

  if (!token) {
    throw new Error("Missing bearer token.");
  }

  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user?.id || !data.user.email) {
    throw new Error("Invalid user token.");
  }

  return {
    id: data.user.id,
    email: data.user.email,
  };
}

export async function requireMasterFromRequest(request: Request): Promise<AuthenticatedUser> {
  const user = await requireUserFromRequest(request);
  const masterEmail = process.env.NEXT_PUBLIC_MASTER_USER_EMAIL;

  if (!masterEmail || user.email !== masterEmail) {
    throw new Error("Master account required.");
  }

  return user;
}
