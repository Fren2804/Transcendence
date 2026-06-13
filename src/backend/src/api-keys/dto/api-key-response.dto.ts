export class ApiKeyResponseDto {
  id!: string;
  name!: string;
  prefix!: string;
  createdAt!: Date;
  lastUsedAt!: Date | null;
}

export class CreatedApiKeyDto extends ApiKeyResponseDto {
  key!: string;
}

export class RevokedApiKeyDto {
  id!: string;
  name!: string;
  prefix!: string;
  revokedAt!: Date | null;
}