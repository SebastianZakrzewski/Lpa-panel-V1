import { z } from "zod";

const uuid = z.string().uuid();

export const reportIdSchema = z.object({ reportId: uuid }).strict();
export const signedDownloadSchema = z.object({ reportId: uuid, workshopId: uuid }).strict();