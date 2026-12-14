import json from "@/generated/proto-reference.json";
import type { ProtoReference } from "@/lib/types";

export const protoReference = json as unknown as ProtoReference;
