import { signInAdmin, signOutAdmin } from "@/lib/admin-session";
import { UserError } from "@/lib/errors";
import { readJson, respond } from "@/lib/respond";

export function POST(request: Request) {
  return respond(async () => {
    const { password } = await readJson<{ password?: string }>(request);
    const problem = await signInAdmin(String(password ?? ""));
    if (problem) throw new UserError(problem);
    return { ok: true };
  });
}

export function DELETE() {
  return respond(async () => {
    await signOutAdmin();
    return { ok: true };
  });
}
