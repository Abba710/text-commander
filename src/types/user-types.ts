export interface UserInterface {
  id: string;
  mail: string | undefined;
  metaData: {
    avatar_url?: string;
    picture?: string;
    full_name?: string;
    name?: string;
  };
}

export interface Entitlement {
  feature_key: string | null;
  feature_type: string | null;
  expires_at: string | null;
}
[];

export type UserPermissions = Record<string, Entitlement>;
