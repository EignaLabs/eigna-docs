import json from "@/generated/realtime-reference.json";
import type { RealtimeReference } from "@/lib/types";

export const realtimeReference = json as unknown as RealtimeReference;
