declare module 'passport-headerapikey' {
  export class HeaderAPIKeyStrategy {
    constructor(
      options: { header: string; prefix?: string },
      verifyCallback: boolean,
    );
  }
}