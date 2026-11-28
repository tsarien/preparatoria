import { createHash, randomBytes } from "node:crypto";

export const nuevoToken = () => randomBytes(32).toString("base64url");

export const hashDelToken = (token: string) => createHash("sha256").update(token).digest("hex");
