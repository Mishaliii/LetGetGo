import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { passwordSchema } from "../../../../lib/auth-utils";

const requestSchema = z.object({
  password: z.string()
});

/**
 * Server-side Zod password policy enforcement for sign-up and reset-password.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const outer = requestSchema.safeParse(body);
    if (!outer.success) {
      return NextResponse.json(
        { valid: false, error: "Password is required." },
        { status: 400 }
      );
    }

    const result = passwordSchema.safeParse(outer.data.password);
    if (!result.success) {
      return NextResponse.json(
        {
          valid: false,
          error: result.error.issues[0]?.message || "Password does not meet security rules."
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ valid: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
