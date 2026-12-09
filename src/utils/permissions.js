// Demo-level "who may edit this record" rule (NOT real security - a backend must enforce this).
// Records created by a signed-in user carry ownerEmail; sample/guest records have none,
// so any signed-in user may manage them.
export function canManage(record, user) {
  if (!user || !record) return false;
  return !record.ownerEmail || record.ownerEmail === user.email;
}
