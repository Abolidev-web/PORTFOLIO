import { AppError } from "@/lib/errors";

export async function readJsonLimited(request: Request, maximumBytes = 24_000): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > maximumBytes) {
    throw new AppError(413, "درخواست از اندازه مجاز بزرگ‌تر است.", "PAYLOAD_TOO_LARGE");
  }

  const reader = request.body?.getReader();
  if (!reader) throw new AppError(400, "بدنه‌ی درخواست JSON معتبر نیست.", "INVALID_JSON");

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maximumBytes) {
        await reader.cancel();
        throw new AppError(413, "درخواست از اندازه مجاز بزرگ‌تر است.", "PAYLOAD_TOO_LARGE");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(Buffer.concat(chunks, totalBytes).toString("utf8")) as unknown;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(400, "بدنه‌ی درخواست JSON معتبر نیست.", "INVALID_JSON");
  }
}
