import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import {
  syncStudentsToSheet,
  syncStudentDirectoryToSheet,
  syncStudentFeeRegisterToSheet,
  syncLedgerToSheet,
  syncMarksToSheet,
  syncReceiptsToSheet,
  syncAllDataToSheet,
  backupDatabaseToDrive,
  getConfiguredSpreadsheetId,
  loadGoogleCredentials
} from "@/lib/google";
import db from "@/lib/db";
import { clearSchoolConfigCache } from "@/lib/cache/schoolConfigCache";

export async function GET(request: Request) {
  const authUser = await getAuthUser(request);
  if (!authUser || authUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { email } = await loadGoogleCredentials();
    if (email) {
      return NextResponse.json({ hasCredentials: true, clientEmail: email });
    }
    return NextResponse.json({ hasCredentials: false });
  } catch (err) {
    return NextResponse.json({ hasCredentials: false });
  }
}

function extractId(input: string): string {
  if (!input) return "";
  let match = input.match(/\/folders\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) return match[1];
  match = input.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) return match[1];
  return input.trim();
}

export async function POST(request: Request) {
  const authUser = await getAuthUser(request);
  if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (authUser.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { action, spreadsheetId, folderId, serviceAccountJson } = body;

    if (!action) {
      return NextResponse.json({ error: "Missing action in request body" }, { status: 400 });
    }

    if (action === "SAVE_CREDENTIALS") {
      if (!serviceAccountJson) {
        return NextResponse.json({ error: "Missing serviceAccountJson content" }, { status: 400 });
      }
      let parsed: Record<string, any>;
      try {
        parsed = typeof serviceAccountJson === "string" ? JSON.parse(serviceAccountJson) : serviceAccountJson;
      } catch (err: any) {
        return NextResponse.json({ error: "Invalid JSON format: " + err.message }, { status: 400 });
      }
      if (!parsed || typeof parsed !== "object" || !parsed.client_email || !parsed.private_key) {
        return NextResponse.json({ error: "JSON is missing 'client_email' or 'private_key'." }, { status: 400 });
      }

      // Persist securely in PostgreSQL SchoolConfig (works on Vercel's read-only serverless FS).
      // Private key is stripped from /api/school responses for all roles.
      const credsPatch = {
        googleCredentials: {
          type: parsed.type || "service_account",
          project_id: parsed.project_id || "",
          private_key_id: parsed.private_key_id || "",
          private_key: parsed.private_key,
          client_email: parsed.client_email,
          client_id: parsed.client_id || "",
        },
      };
      await db.$queryRawUnsafe(
        `INSERT INTO "SchoolConfig" ("id", "data", "updatedAt")
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT ("id")
         DO UPDATE SET
           "data" = "SchoolConfig"."data" || EXCLUDED."data",
           "updatedAt" = NOW()`,
        "singleton",
        JSON.stringify(credsPatch)
      );
      clearSchoolConfigCache();

      await db.auditLog.create({
        data: {
          userId: authUser.userId,
          action: "GOOGLE_CREDENTIALS_UPDATED",
          entityType: "SchoolConfig",
          entityId: "singleton",
          newValues: JSON.stringify({ clientEmail: parsed.client_email, updatedAt: new Date().toISOString() }),
        },
      }).catch((err) => console.error("Audit log error on Google creds:", err));

      return NextResponse.json({ success: true, clientEmail: parsed.client_email });
    }

    const cleanSheetId = extractId(spreadsheetId) || (await getConfiguredSpreadsheetId());

    if (action === "SYNC_DIRECTORY") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      const result = await syncStudentDirectoryToSheet(cleanSheetId);
      return NextResponse.json(result);
    }

    if (action === "SYNC_FEE_REGISTER") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      const result = await syncStudentFeeRegisterToSheet(cleanSheetId);
      return NextResponse.json(result);
    }

    if (action === "SYNC_STUDENTS") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      const result = await syncStudentsToSheet(cleanSheetId);
      return NextResponse.json(result);
    }

    if (action === "SYNC_RECEIPTS") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      const result = await syncReceiptsToSheet(cleanSheetId);
      return NextResponse.json(result);
    }

    if (action === "SYNC_LEDGER") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      const result = await syncLedgerToSheet(cleanSheetId);
      return NextResponse.json(result);
    }

    if (action === "SYNC_MARKS") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      const result = await syncMarksToSheet(cleanSheetId);
      return NextResponse.json(result);
    }

    if (action === "SYNC_ALL") {
      if (!cleanSheetId) {
        return NextResponse.json({ error: "Missing spreadsheetId. Please configure it in School Settings." }, { status: 400 });
      }
      // ── EGRESS P1: Debounce accidental repeated manual full syncs (double-clicks).
      try {
        const { db } = await import("@/lib/db");
        const cfgRow = await db.schoolConfig.findUnique({ where: { id: "singleton" } });
        const lastSyncedStr = (cfgRow?.data as any)?.googleLastSynced;
        if (lastSyncedStr) {
          const elapsed = Date.now() - new Date(lastSyncedStr).getTime();
          if (elapsed >= 0 && elapsed < 2 * 60 * 1000) {
            return NextResponse.json({
              success: true,
              skipped: true,
              lastSynced: lastSyncedStr,
              message: `A full Google Sheets sync ran ${Math.round(elapsed / 1000)}s ago. Skipped to conserve bandwidth — please retry in a couple of minutes.`,
            });
          }
        }
      } catch (e) {}
      const result = await syncAllDataToSheet(cleanSheetId);
      // The shared process-local guard also covers concurrent cron/manual calls.
      // A cooldown hit must not advance the persisted successful-sync timestamp.
      if (result.skipped) return NextResponse.json(result);
      const nowIso = new Date().toISOString();
      try {
        const { db } = await import("@/lib/db");
        const schoolConfigRow = await db.schoolConfig.findUnique({ where: { id: "singleton" } });
        const cfgData = (schoolConfigRow?.data as any) || {};
        await db.schoolConfig.upsert({
          where: { id: "singleton" },
          update: { data: { ...cfgData, googleLastSynced: nowIso } },
          create: { id: "singleton", data: { ...cfgData, googleLastSynced: nowIso } },
        });
      } catch (err: any) {
        console.warn("[GOOGLE API] Notice updating SchoolConfig lastSynced timestamp:", err.message);
      }
      return NextResponse.json(result);
    }

    if (action === "BACKUP_DB") {
      const cleanFolderId = extractId(folderId);
      if (!cleanFolderId) {
        return NextResponse.json({ error: "Missing folderId" }, { status: 400 });
      }
      const result = await backupDatabaseToDrive(cleanFolderId);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: `Invalid action: ${action}` }, { status: 400 });
  } catch (error: any) {
    console.error("Google integration error:", error);
    let msg = error.message || "Failed to process Google integration request";
    if (msg.includes("DECODER routines::unsupported") || msg.includes("ERR_OSSL_UNSUPPORTED")) {
      msg = "⚠ Invalid or truncated Google Private Key. Please generate a fresh JSON key from Google Cloud Console.";
    } else if (msg.includes("storage quota") || msg.includes("Service Accounts do not have storage quota")) {
      msg = "⚠ Google Quota Constraint: Google Service Accounts cannot upload files directly to personal Gmail Drive folders (0MB quota). For personal Gmail accounts, use 'Sync Students' or 'Sync Financials' (Google Sheets) above, or upload to a Google Workspace Shared Drive folder.";
    } else if (msg.includes("File not found") || msg.includes("permission") || msg.includes("404")) {
      const { email } = await loadGoogleCredentials().catch(() => ({ email: undefined }));
      const shareEmail = email || "your Google Service Account email";
      msg = `⚠ Access Permission Required: Please open your Google Drive folder (or Sheet), click 'Share' button, and add '${shareEmail}' with Editor permission.`;
    }
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
