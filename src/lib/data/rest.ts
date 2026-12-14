import json from "@/generated/rest-reference.json";
import type { RestReference } from "@/lib/types";

export const restReference = json as unknown as RestReference;
