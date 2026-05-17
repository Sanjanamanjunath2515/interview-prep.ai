/** In-memory mock database for local development and demos. */

import { db as mockDb } from "@/lib/mock/firestore";
import { MockSessionAuth } from "@/lib/mock/session";

export const db = mockDb;
export const auth = new MockSessionAuth();
