"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { sessionStore } from "@/app-container";
import { ACCOUNT_PATH } from "./account-view-model";

/** Header link: "Sign in", or "Account" when this browser has a session. */
export default function AccountLink() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => setSignedIn(sessionStore.read() !== null), []);
  return <Link href={ACCOUNT_PATH} className="nav-account">{signedIn ? "Account" : "Sign in"}</Link>;
}
