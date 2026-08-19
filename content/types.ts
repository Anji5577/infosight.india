export type MediaAsset = {
  /** Local path under /public/media — remote URLs are never used in markup. */
  src: string
  width: number
  height: number
  /** 20px base64 WebP placeholder, inlined so it costs no extra request. */
  lqip: string
}
