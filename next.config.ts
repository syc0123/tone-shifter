import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// `npm run dev` 중 Cloudflare 바인딩(env vars, KV, R2 등)을 사용 가능하게 한다.
// 운영 빌드(`npm run deploy`)에는 영향 없음.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {};

export default nextConfig;
