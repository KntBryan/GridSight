import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Validation schema for overriding an outage incident's lifecycle status.
 */
const overrideSchema = z.object({ status: z.enum(["unconfirmed", "active", "restored"]) });

/**
 * Manually updates the lifecycle status of an outage incident.
 *
 * @param request - Next.js HTTP request with JSON payload containing `{ status }`.
 * @param params - Route parameters containing the target `outageId` UUID.
 * @returns {Promise<NextResponse>} JSON response indicating success ({ ok: true }) or error status (HTTP 400, 401, 403, 500).
 *
 * @remarks
 * Sets `restored_at` timestamp when moving to `restored`.
 * If marked as restored, automatically alerts citizens who follow that barangay with an in-app
 * restoration notification via the service role client.
 *
 * @security Admin - Requires active administrator session and role.
 */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ outageId: string }> }) {
  const { outageId } = await params;
  const id = z.string().uuid().safeParse(outageId);
  const body = overrideSchema.safeParse(await request.json().catch(() => null));
  if (!id.success || !body.success) return NextResponse.json({ error: "Invalid outage override." }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  const authorization = await requireAdmin(supabase);
  if (!authorization.ok) return authorization.response;

  const { error } = await supabase.from("outages").update({
    status: body.data.status,
    restored_at: body.data.status === "restored" ? new Date().toISOString() : null,
  }).eq("id", id.data);
  if (error) return NextResponse.json({ error: "The outage status could not be updated." }, { status: 500 });

  // If status was overridden to restored, notify followed users of this area
  if (body.data.status === "restored" && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const adminClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { persistSession: false } }
      );

      const { data: outageData } = await adminClient
        .from("outages")
        .select("area_id, areas(name)")
        .eq("id", id.data)
        .single();

      if (outageData) {
        const areaName = (Array.isArray(outageData.areas)
          ? outageData.areas[0]?.name
          : (outageData.areas as { name: string } | null)?.name) ?? "your area";

        const { data: followers } = await adminClient
          .from("user_areas")
          .select("user_id")
          .eq("area_id", outageData.area_id)
          .eq("notifications_enabled", true);

        if (followers && followers.length > 0) {
          const { data: existing } = await adminClient
            .from("notifications")
            .select("user_id")
            .eq("outage_id", id.data)
            .eq("kind", "outage_restored")
            .is("update_id", null);

          const existingIds = new Set((existing ?? []).map((n) => n.user_id));
          const rows = followers
            .filter((f) => !existingIds.has(f.user_id))
            .map((f) => ({
              user_id: f.user_id,
              outage_id: id.data,
              kind: "outage_restored" as const,
              message: `Power appears to be restored in ${areaName}.`,
            }));

          if (rows.length > 0) {
            await adminClient.from("notifications").insert(rows);
          }
        }
      }
    } catch {
      // Non-blocking: status was already successfully updated
    }
  }

  return NextResponse.json({ ok: true });
}
