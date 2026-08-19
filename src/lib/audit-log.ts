// Audit logging utility

export interface AuditLogEntry {
  timestamp: number;
  userId?: string;
  action: string;
  resource?: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  status: "success" | "failure";
}

// In-memory audit log (in production, store in database)
const auditLogs: AuditLogEntry[] = [];
const MAX_LOGS = 1000;

/**
 * Log an audit event
 */
export function logAudit(entry: Omit<AuditLogEntry, "timestamp">): void {
  const log: AuditLogEntry = {
    timestamp: Date.now(),
    ...entry,
  };

  auditLogs.unshift(log);

  // Keep only the last MAX_LOGS entries
  if (auditLogs.length > MAX_LOGS) {
    auditLogs.pop();
  }

  // Console output for debugging
  const status = log.status === "success" ? "✓" : "✗";
  console.log(
    `[AUDIT] ${status} ${log.action} | user=${log.userId || "anon"} | resource=${log.resource || "-"} | ${log.resourceId || ""}`
  );
}

/**
 * Get recent audit logs
 */
export function getAuditLogs(limit: number = 50): AuditLogEntry[] {
  return auditLogs.slice(0, limit);
}

/**
 * Get audit logs for a specific user
 */
export function getUserAuditLogs(
  userId: string,
  limit: number = 50
): AuditLogEntry[] {
  return auditLogs.filter((log) => log.userId === userId).slice(0, limit);
}

/**
 * Get audit logs for a specific resource
 */
export function getResourceAuditLogs(
  resource: string,
  resourceId?: string,
  limit: number = 50
): AuditLogEntry[] {
  return auditLogs
    .filter(
      (log) =>
        log.resource === resource &&
        (resourceId ? log.resourceId === resourceId : true)
    )
    .slice(0, limit);
}

/**
 * Clear audit logs (for testing)
 */
export function clearAuditLogs(): void {
  auditLogs.length = 0;
}
