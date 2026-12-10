import type { Plugin } from 'vite'
/** Serves Twemoji's pictures at /emoji/ while developing, and copies them into the build. */
export declare function kestonEmoji(options?: { path?: string }): Plugin
