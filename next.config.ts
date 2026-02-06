import type { NextConfig } from "next";
import type { RemotePattern } from "next/dist/shared/lib/image-config";

const imageHost = process.env.NEXT_PUBLIC_IMAGE_HOST;
const imageProtocol: RemotePattern["protocol"] =
  process.env.NEXT_PUBLIC_IMAGE_PROTOCOL === "http" ? "http" : "https";
const imagePort = process.env.NEXT_PUBLIC_IMAGE_PORT;

const remotePatterns: RemotePattern[] = [
  {
    protocol: "http",
    hostname: "localhost",
    port: "9000",
    pathname: "/static/**",
  },
  {
    protocol: "http",
    hostname: "127.0.0.1",
    port: "9000",
    pathname: "/static/**",
  },
  {
    protocol: "https",
    hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
    pathname: "/**",
  },
];

if (imageHost) {
  const hostPattern: RemotePattern = {
    protocol: imageProtocol,
    hostname: imageHost,
    pathname: "/**",
  };

  if (imagePort) {
    hostPattern.port = imagePort;
  }

  remotePatterns.push(hostPattern);
}

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    remotePatterns,
  },
};

export default nextConfig;
