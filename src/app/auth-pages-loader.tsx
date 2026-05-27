"use client";

import dynamic from "next/dynamic";

const AuthPages = dynamic(() => import("./auth-pages").then((module) => module.AuthPages), {
  ssr: false,
});

export function AuthPagesLoader() {
  return <AuthPages />;
}
