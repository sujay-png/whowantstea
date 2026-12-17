/** A problem the person can fix; its message is shown as is. */
export class UserError extends Error {}

/** Something only the admin, or only the owner, may do. */
export class NotAllowedError extends Error {}
