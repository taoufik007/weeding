export function currentUrl() {
  return typeof window === "undefined" ? "/" : window.location.href;
}

export function safeReturnTo() {
  if (typeof window === "undefined") return "/";

  const params = new URLSearchParams(window.location.search);
  const candidate = params.get("returnTo") || params.get("from_url");
  if (!candidate) return "/";

  try {
    const url = new URL(candidate, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}

export function returnToSearch(returnTo) {
  return returnTo && returnTo !== "/" ? { returnTo } : {};
}
