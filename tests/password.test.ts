import { describe, expect, it } from "vitest";
import { hashPassword, validateAdminPassword, verifyPassword } from "@/lib/security/password";

describe("scrypt password hashing", () => {
  it("hashes with a random salt and verifies only the correct password", async () => {
    const first = await hashPassword("Correct-Horse-2026!");
    const second = await hashPassword("Correct-Horse-2026!");
    expect(first).not.toBe(second);
    expect(first.startsWith("scrypt$16384$8$1$")).toBe(true);
    expect(await verifyPassword("Correct-Horse-2026!", first)).toBe(true);
    expect(await verifyPassword("Wrong-Horse-2026!", first)).toBe(false);

    const parts = first.split("$");
    const hashText = parts[5];
    const flippedHead = `${hashText[0] === "A" ? "B" : "A"}${hashText.slice(1)}`;
    expect(await verifyPassword("Correct-Horse-2026!", [...parts.slice(0, 5), flippedHead].join("$"))).toBe(false);
    expect(await verifyPassword("Correct-Horse-2026!", `${first.slice(0, -2)}xx`)).toBe(false);
    expect(await verifyPassword("Correct-Horse-2026!", `${first}A`)).toBe(false);
    expect(await verifyPassword("anything", "not-a-valid-hash")).toBe(false);
  });

  it("enforces strong admin password rules", () => {
    expect(validateAdminPassword("short1A")).toBe(false);
    expect(validateAdminPassword("onlyletterslong")).toBe(false);
    expect(validateAdminPassword("12345678901234")).toBe(false);
    expect(validateAdminPassword("StrongPassword2026")).toBe(true);
  });
});
