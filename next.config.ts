import type { NextConfig } from "next";

/** Default config — avoid `experimental.devtoolSegmentExplorer: false`; on Next 15.5.x it can break dev RSC (`clientReferenceManifest` invariant). */
const nextConfig: NextConfig = {};

export default nextConfig;
