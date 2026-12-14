import outlineJson from "@/generated/outline.json";

export interface OutlineOperation {
  id: string;
  method: string;
  path: string;
  summary: string;
  tag: string;
}

export interface OutlineChannel {
  id: string;
  channel: string;
  eventType: string;
  direction: "subscribe" | "publish";
  group: string;
  summary: string;
}

export interface OutlineProto {
  id: string;
  name: string;
  messages: number;
  services: number;
  enums: number;
  bytes: number;
}

export interface TocEntry {
  id: string;
  title: string;
}

/**
 * The outline of the site: what the navigation, the counts and the page outlines need, without the full reference
 * data. Written by scripts/generate-docs-index.mjs together with the search index.
 */
export interface Outline {
  stats: {
    operations: number;
    paths: number;
    schemas: number;
    channels: number;
    protoFiles: number;
    messages: number;
    services: number;
  };
  operations: OutlineOperation[];
  channels: OutlineChannel[];
  protos: OutlineProto[];
  toc: Record<string, TocEntry[]>;
}

export const outline = outlineJson as unknown as Outline;
