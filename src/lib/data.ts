import protoJson from "@/generated/proto-reference.json";
import realtimeJson from "@/generated/realtime-reference.json";
import restJson from "@/generated/rest-reference.json";
import type { ProtoReference, RealtimeReference, RestReference } from "@/lib/types";

export const restReference = restJson as unknown as RestReference;
export const realtimeReference = realtimeJson as unknown as RealtimeReference;
export const protoReference = protoJson as unknown as ProtoReference;
