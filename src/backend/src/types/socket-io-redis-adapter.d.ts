declare module '@socket.io/redis-adapter' {
  export function createAdapter(pubClient: unknown, subClient: unknown): any;
}