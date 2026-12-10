export interface LoginSession {
  token: string;
  hasProfile: boolean;
}

export interface GoogleLoginInput {
  idToken: string;
}
