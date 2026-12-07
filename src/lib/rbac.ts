export function canApproveListings(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}

export function canAccessAdminPanel(role?: string | null): boolean {
  return role === "SUPER_ADMIN" || role === "STAFF" || role === "SEO_OPERATOR";
}

export function canManagePricingAndBilling(role?: string | null): boolean {
  return role === "SUPER_ADMIN";
}
