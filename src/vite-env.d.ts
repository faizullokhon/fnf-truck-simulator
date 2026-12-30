/// <reference types="vite/client" />
declare module '*.glb?inline' { const s: string; export default s; }
interface Window { claude?: { use(name: string): Promise<unknown> }; __sim?: unknown }
