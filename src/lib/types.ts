export interface SchemaProperty {
  name: string;
  required: boolean;
  schema: SchemaNode;
}

export interface SchemaNode {
  type: string;
  ref?: string;
  format?: string;
  description?: string;
  enum?: Array<string | number>;
  minimum?: number;
  maximum?: number;
  nullable?: boolean;
  items?: SchemaNode;
  properties?: SchemaProperty[];
  additionalProperties?: SchemaNode;
  variants?: SchemaNode[];
}

export interface RestParameter {
  name: string;
  in: string;
  required: boolean;
  description: string;
  schema: SchemaNode;
  example: unknown;
}

export interface RestRequestBody {
  required: boolean;
  contentTypes: string[];
  schema: SchemaNode;
  example: unknown;
}

export interface RestResponse {
  status: string;
  description: string;
  contentTypes: string[];
  schema: SchemaNode | null;
  example?: unknown;
}

export interface RestOperation {
  id: string;
  operationId: string;
  method: string;
  path: string;
  tag: string;
  summary: string;
  description: string;
  security: string[];
  parameters: RestParameter[];
  requestBody: RestRequestBody | null;
  responses: RestResponse[];
  examples: {
    curl: string;
    typescript: string;
    python: string;
    rust: string;
  };
}

export interface RestTagGroup {
  name: string;
  slug: string;
  count: number;
  operationIds: string[];
}

export interface RestReference {
  title: string;
  version: string;
  summary: string;
  description: string;
  baseUrl: string;
  securitySchemes: Record<string, { type: string; scheme?: string; in?: string; name?: string; description?: string; bearerFormat?: string }>;
  stats: {
    pathCount: number;
    operationCount: number;
    schemaCount: number;
    tagCount: number;
  };
  schemas: Record<string, SchemaNode>;
  tags: RestTagGroup[];
  operations: RestOperation[];
}

export interface RealtimeChannel {
  id: string;
  channel: string;
  direction: "subscribe" | "publish";
  eventType: string;
  protoMessage: string;
  shortMessage: string;
  group: "Organization Events" | "Session Control";
  summary: string;
  description: string;
  schema: SchemaNode;
  exampleFrame: unknown;
  snippets: {
    typescript: string;
    python: string;
    rust: string;
  };
}

export interface RealtimeReference {
  title: string;
  version: string;
  description: string;
  transport: {
    protocol: string;
    host: string;
    path: string;
    url: string;
    heartbeatIntervalSeconds: number;
    idleTimeoutSeconds: number;
    maxFrameBytes: number;
    contentTypes: string[];
  };
  envelope: {
    protoMessage: string;
    fields: string[];
    schema: SchemaNode;
  };
  stats: {
    channelCount: number;
    organizationEventCount: number;
    sessionControlCount: number;
  };
  schemas: Record<string, SchemaNode>;
  channels: RealtimeChannel[];
}

export interface ProtoField {
  name: string;
  type: string;
  number: number;
  modifier: string;
  jsonName: string;
  doc: string;
}

export interface ProtoOneof {
  name: string;
  doc: string;
  fields: ProtoField[];
}

export interface ProtoMessage {
  name: string;
  doc: string;
  fields: ProtoField[];
  oneofs: ProtoOneof[];
}

export interface ProtoEnum {
  name: string;
  doc: string;
  values: Array<{ name: string; number: number; doc: string }>;
}

export interface ProtoRpc {
  name: string;
  requestType: string;
  responseType: string;
  doc: string;
  httpMethod?: string;
  httpPath?: string;
  summary?: string;
}

export interface ProtoService {
  name: string;
  doc: string;
  rpcs: ProtoRpc[];
}

export interface ProtoFileSpec {
  id: string;
  file: string;
  name: string;
  downloadUrl: string;
  sha256: string;
  bytes: number;
  lineCount: number;
  packageName: string;
  imports: string[];
  leadingComment: string;
  services: ProtoService[];
  messages: ProtoMessage[];
  enums: ProtoEnum[];
  source: string;
}

export interface ProtoDownloadArtifact {
  path: string;
  downloadUrl: string;
  format: string;
  bytes: number;
  sha256: string;
}

export interface ProtoReference {
  schemaVersion: string;
  protoSchemaVersion: string;
  source: {
    repository: string;
    basePath: string;
  };
  sync: {
    sourceRepository: string;
    sourceRef: string;
    sourceSha: string;
    manifestSha256: string;
    fileCount: number;
    protoFileCount: number;
  } | null;
  stats: {
    artifactCount: number;
    protoFileCount: number;
    serviceCount: number;
    messageCount: number;
    enumCount: number;
  };
  downloads: ProtoDownloadArtifact[];
  files: ProtoFileSpec[];
}

export type TopTabId = "architecture" | "security" | "rest" | "websockets" | "protobuf" | "sdks";

export interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Page" | "REST Endpoint" | "WebSocket" | "Protobuf";
  badge?: string;
  path: string;
  keywords: string;
}
