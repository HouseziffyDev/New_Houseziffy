import { auth } from "@/lib/firebase";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export const apiUrl = (path: string) => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  return `${API_URL}${path}`;
};

export async function adminFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in to access admin services.");
  }

  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  return fetch(input, { ...init, headers });
}
