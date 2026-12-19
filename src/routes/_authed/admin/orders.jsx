import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, RefreshCw, Shield, Trash2, UserPlus, X } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { REGISTRATION_MODELS, REGISTRATION_PACKAGES } from "@/lib/registration-catalog";

export const Route = createFileRoute("/_authed/admin/orders")({
  head: () => ({ meta: [{ title: "Demandes de packs — The Unique Invite" }] }),
  component: PackageOrdersPage,
});

const PAYMENT_METHOD_LABELS = {
  gumroad: "Gumroad · paiement en ligne",
  whatsapp_transfer: "Virement via WhatsApp",
  callback: "Rappel par l’équipe",
  unknown: "Non renseigné",
};

function PackageOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [accounts, setAccounts] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [view, setView] = useState("orders");
  const [refreshKey, setRefreshKey] = useState(0);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [packageEdits, setPackageEdits] = useState({});

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/api/admin/package-orders"), apiRequest("/api/admin/accounts")])
      .then(([pending, accountList]) => {
        if (!active) return;
        setOrders(pending.orders);
        setAccounts(accountList.accounts);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => {
        if (active) {
          setOrders((current) => current ?? []);
          setAccounts((current) => current ?? []);
        }
      });
    return () => { active = false; };
  }, [refreshKey]);

  function refresh() {
    setOrders(null);
    setAccounts(null);
    setError("");
    setRefreshKey((current) => current + 1);
  }

  async function decide(orderId, decision) {
    setBusyId(orderId);
    setError("");
    try {
      await apiRequest(`/api/admin/package-orders/${orderId}/decision`, {
        method: "POST",
        body: { decision },
      });
      refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  async function changeAccess(accountId, action) {
    setBusyId(accountId);
    setError("");
    try {
      await apiRequest(`/api/admin/accounts/${accountId}/access`, { method: "POST", body: { action } });
      refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  async function changePackage(accountId, packageKey, modelId) {
    setBusyId(accountId);
    setError("");
    try {
      await apiRequest(`/api/admin/accounts/${accountId}/package`, { method: "POST", body: { packageKey, modelId } });
      refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  async function deleteAccount(accountId) {
    if (!window.confirm("Supprimer définitivement ce compte, ses faire-part, invités et données associées ?")) return;
    setBusyId(accountId);
    setError("");
    try {
      await apiRequest(`/api/admin/accounts/${accountId}`, { method: "DELETE" });
      refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  async function changeRole(accountId, role) {
    setBusyId(accountId);
    setError("");
    try {
      await apiRequest(`/api/admin/accounts/${accountId}/role`, { method: "POST", body: { role } });
      refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  async function inviteAdmin(event) {
    event.preventDefault();
    setBusyId("invite");
    setError("");
    try {
      await apiRequest("/api/admin/accounts/admin-invite", { method: "POST", body: { name: adminName, email: adminEmail } });
      setAdminName("");
      setAdminEmail("");
      refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  }

  const formatDate = (value) => {
    if (!value) return "";
    const date = new Date(`${String(value).replace(" ", "T")}Z`);
    return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(date);
  };
  const sales = (accounts || []).filter((account) =>
    account.role !== "admin"
    && account.account_status === "approved"
    && account.order_status === "approved"
    && account.order_id,
  );
  const salesByMethod = (method) => sales.filter((account) => (account.payment_method || "unknown") === method);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="label-caps">Administration</p>
          <h1 className="mt-2 font-heading text-[32px] leading-tight">Demandes de packs</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">Connecté en tant que {user?.name || user?.email}</p>
        </div>
        <button type="button" onClick={refresh} className="inline-flex h-9 items-center gap-2 border border-border px-3 text-[12px] text-muted-foreground transition-colors hover:text-foreground">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Actualiser
        </button>
      </div>

      {error && <p role="alert" className="mt-5 border border-destructive/30 bg-destructive/10 p-3 text-[13px] text-destructive">{error}</p>}
      <div className="mt-7 flex gap-1 border-b border-border" role="tablist" aria-label="Gestion des comptes">
        <button type="button" role="tab" aria-selected={view === "orders"} onClick={() => setView("orders")} className={`border-b-2 px-4 py-3 text-[13px] ${view === "orders" ? "border-accent text-foreground" : "border-transparent text-muted-foreground"}`}>Demandes ({orders?.length ?? "…"})</button>
        <button type="button" role="tab" aria-selected={view === "accounts"} onClick={() => setView("accounts")} className={`border-b-2 px-4 py-3 text-[13px] ${view === "accounts" ? "border-accent text-foreground" : "border-transparent text-muted-foreground"}`}>Comptes ({accounts?.length ?? "…"})</button>
        <button type="button" role="tab" aria-selected={view === "sales"} onClick={() => setView("sales")} className={`border-b-2 px-4 py-3 text-[13px] ${view === "sales" ? "border-accent text-foreground" : "border-transparent text-muted-foreground"}`}>Ventes ({accounts === null ? "…" : sales.length})</button>
      </div>

      {view === "sales" && (
        <section role="tabpanel" aria-label="Ventes approuvées">
          <p className="py-4 text-[12px] text-muted-foreground">Une vente correspond à un compte client dont le compte et la commande sont approuvés.</p>
          {accounts === null ? (
            <p className="py-10 text-[14px] text-muted-foreground">Chargement des ventes…</p>
          ) : (
            <>
              <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
                <div className="border-b border-border px-3 py-4 sm:border-b-0 sm:border-r"><dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Total approuvé</dt><dd className="mt-1 text-[24px] font-medium">{sales.length}</dd></div>
                <div className="border-b border-border px-3 py-4 sm:border-b-0 sm:border-r"><dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Gumroad</dt><dd className="mt-1 text-[24px] font-medium">{salesByMethod("gumroad").length}</dd></div>
                <div className="border-b border-border px-3 py-4 sm:border-b-0 sm:border-r"><dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Virement WhatsApp</dt><dd className="mt-1 text-[24px] font-medium">{salesByMethod("whatsapp_transfer").length}</dd></div>
                <div className="px-3 py-4"><dt className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Rappel équipe</dt><dd className="mt-1 text-[24px] font-medium">{salesByMethod("callback").length}</dd></div>
              </dl>
              {sales.length === 0 ? (
                <p className="py-12 text-[14px] text-muted-foreground">Aucun compte client approuvé pour le moment.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-[12px]">
                    <thead><tr className="border-b border-border text-[10px] uppercase tracking-[0.1em] text-muted-foreground"><th className="py-3 pr-4 font-medium">Client</th><th className="py-3 pr-4 font-medium">Pack</th><th className="py-3 pr-4 font-medium">Paiement</th><th className="py-3 pr-4 font-medium">Approuvé le</th><th className="py-3 font-medium">Compte</th></tr></thead>
                    <tbody className="divide-y divide-border">
                      {sales.map((account) => (
                        <tr key={account.order_id}>
                          <td className="py-3 pr-4"><span className="block font-medium">{account.name}</span><span className="text-muted-foreground">{account.email}</span></td>
                          <td className="py-3 pr-4">{account.package_name}</td>
                          <td className="py-3 pr-4">{PAYMENT_METHOD_LABELS[account.payment_method] || PAYMENT_METHOD_LABELS.unknown}</td>
                          <td className="py-3 pr-4">{formatDate(account.approved_at || account.order_created_at)}</td>
                          <td className="py-3">{account.account_status === "approved" ? "Approuvé" : "En attente"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {view === "orders" && (
        <section role="tabpanel">
          {orders === null && <p className="py-10 text-[14px] text-muted-foreground">Chargement des demandes…</p>}
          {orders?.length === 0 && <p className="py-12 text-[14px] text-muted-foreground">Aucune demande en attente.</p>}
          {orders?.length > 0 && (
            <div className="divide-y divide-border">
              {orders.map((order) => (
                <article key={order.id} className="grid gap-4 py-6 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="font-medium">{order.name}</p>
                      <a href={`mailto:${order.email}`} className="mt-1 block break-all text-[13px] text-muted-foreground hover:text-foreground">{order.email}</a>
                      <a href={`https://wa.me/${String(order.phone).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-[13px] text-muted-foreground hover:text-foreground">{order.phone}</a>
                    </div>
                    <div className="text-[13px]">
                      <p>{order.package_name} · {Number(order.price_mad).toLocaleString("fr-FR")} DH</p>
                      <p className="mt-1 text-muted-foreground">Accès : {order.duration_months} mois</p>
                      <p className="mt-1 text-muted-foreground">Modèle : {order.model_id}</p>
                    </div>
                    <p className="text-[12px] text-muted-foreground">Paiement : {PAYMENT_METHOD_LABELS[order.payment_method] || PAYMENT_METHOD_LABELS.callback}<br />Code vérifié par {order.verification_method === "whatsapp" ? "WhatsApp" : "e-mail"}<br />Reçue le {formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" disabled={busyId === order.id} onClick={() => decide(order.id, "approve")} className="inline-flex h-10 items-center gap-2 rounded-sm bg-[#173a2d] px-4 text-[12px] text-white transition-opacity hover:opacity-85 disabled:opacity-50"><Check className="h-4 w-4" aria-hidden="true" />Approuver</button>
                    <button type="button" disabled={busyId === order.id} onClick={() => decide(order.id, "reject")} className="inline-flex h-10 items-center gap-2 rounded-sm border border-border px-4 text-[12px] text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"><X className="h-4 w-4" aria-hidden="true" />Refuser</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {view === "accounts" && (
        <section role="tabpanel">
          <form onSubmit={inviteAdmin} className="mt-6 grid gap-3 border-b border-border pb-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="block text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Nom du nouvel admin<input value={adminName} onChange={(event) => setAdminName(event.target.value)} minLength={2} maxLength={120} required className="mt-2 block h-10 w-full rounded-sm border border-border bg-background px-3 text-[13px] normal-case tracking-normal text-foreground" /></label>
            <label className="block text-[11px] uppercase tracking-[0.12em] text-muted-foreground">E-mail<input type="email" value={adminEmail} onChange={(event) => setAdminEmail(event.target.value)} required className="mt-2 block h-10 w-full rounded-sm border border-border bg-background px-3 text-[13px] normal-case tracking-normal text-foreground" /></label>
            <button type="submit" disabled={busyId === "invite"} className="inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-foreground px-4 text-[12px] text-background disabled:opacity-50"><UserPlus className="h-4 w-4" aria-hidden="true" />Inviter un admin</button>
            <p className="text-[11px] text-muted-foreground sm:col-span-3">Un lien sécurisé pour choisir son mot de passe sera envoyé par e-mail.</p>
          </form>

          {accounts === null && <p className="py-10 text-[14px] text-muted-foreground">Chargement des comptes…</p>}
          {accounts?.length === 0 && <p className="py-12 text-[14px] text-muted-foreground">Aucun compte.</p>}
          {accounts?.length > 0 && (
            <div className="divide-y divide-border">
              {accounts.map((account) => (
                <article key={account.id} className="grid gap-4 py-5 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="font-medium">{account.name}</p>
                      <a href={`mailto:${account.email}`} className="mt-1 block break-all text-[13px] text-muted-foreground hover:text-foreground">{account.email}</a>
                      {account.phone && <a href={`https://wa.me/${String(account.phone).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-[13px] text-muted-foreground hover:text-foreground">{account.phone}</a>}
                    </div>
                    <div className="text-[12px]">
                      <p>{account.role === "admin" ? "Administrateur" : "Client"} · {account.account_status === "approved" ? "Approuvé" : account.account_status === "pending" ? "En attente" : account.account_status === "blocked" ? "Bloqué" : "Refusé"}</p>
                      <p className="mt-1 text-muted-foreground">Créé le {formatDate(account.created_at)}</p>
                    </div>
                    <div className="text-[12px] text-muted-foreground">
                      {account.package_name ? <><p className="text-foreground">{account.package_name} · {Number(account.price_mad).toLocaleString("fr-FR")} DH</p><p className="mt-1">Durée : {account.duration_months} mois</p><p className="mt-1">{account.access_expires_at ? `Expire le ${formatDate(account.access_expires_at)}` : "Accès en attente d’approbation"}</p>{account.payment_method && <p className="mt-1">Paiement : {PAYMENT_METHOD_LABELS[account.payment_method] || PAYMENT_METHOD_LABELS.callback}</p>}</> : <p>Aucun pack associé</p>}
                    </div>
                  </div>
                  {account.role !== "admin" && (
                    <div className="mb-3 grid gap-2 rounded-sm border border-border p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                      <label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Pack
                        <select
                          value={packageEdits[account.id]?.packageKey ?? account.package_key ?? "basic"}
                          onChange={(event) => setPackageEdits((current) => ({ ...current, [account.id]: { ...current[account.id], packageKey: event.target.value, modelId: current[account.id]?.modelId ?? account.model_id ?? REGISTRATION_MODELS[0].id } }))}
                          className="mt-2 h-9 w-full rounded-sm border border-border bg-background px-2 text-[12px] normal-case tracking-normal"
                        >
                          {REGISTRATION_PACKAGES.map((item) => <option key={item.key} value={item.key}>{item.name} · {item.priceMad} DH</option>)}
                        </select>
                      </label>
                      <label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Modèle
                        <select
                          value={packageEdits[account.id]?.modelId ?? account.model_id ?? REGISTRATION_MODELS[0].id}
                          onChange={(event) => setPackageEdits((current) => ({ ...current, [account.id]: { ...current[account.id], packageKey: current[account.id]?.packageKey ?? account.package_key ?? "basic", modelId: event.target.value } }))}
                          className="mt-2 h-9 w-full rounded-sm border border-border bg-background px-2 text-[12px] normal-case tracking-normal"
                        >
                          {REGISTRATION_MODELS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                        </select>
                      </label>
                      <button
                        type="button"
                        disabled={busyId === account.id}
                        onClick={() => changePackage(account.id, packageEdits[account.id]?.packageKey ?? account.package_key ?? "basic", packageEdits[account.id]?.modelId ?? account.model_id ?? REGISTRATION_MODELS[0].id)}
                        className="h-9 rounded-sm bg-[#173a2d] px-3 text-[11px] text-white disabled:opacity-50"
                      >Modifier le pack</button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {account.account_status === "pending" && account.order_status === "pending_approval" && <button type="button" disabled={busyId === account.order_id} onClick={() => decide(account.order_id, "approve")} className="inline-flex h-9 items-center gap-2 rounded-sm bg-[#173a2d] px-3 text-[11px] text-white disabled:opacity-50"><Check className="h-3.5 w-3.5" aria-hidden="true" />Approuver</button>}
                    {account.role !== "admin" && account.account_status === "approved" && <button type="button" disabled={busyId === account.id} onClick={() => changeRole(account.id, "admin")} className="inline-flex h-9 items-center gap-2 rounded-sm border border-[#b8975a]/60 px-3 text-[11px] text-foreground disabled:opacity-50"><Shield className="h-3.5 w-3.5" aria-hidden="true" />Promouvoir admin</button>}
                    {account.account_status === "blocked" ? <button type="button" disabled={busyId === account.id} onClick={() => changeAccess(account.id, "unblock")} className="inline-flex h-9 items-center gap-2 rounded-sm border border-border px-3 text-[11px] text-muted-foreground disabled:opacity-50">Réactiver</button> : account.account_status === "approved" && <button type="button" disabled={busyId === account.id || account.id === user?.id} onClick={() => changeAccess(account.id, "block")} className="inline-flex h-9 items-center gap-2 rounded-sm border border-border px-3 text-[11px] text-muted-foreground disabled:opacity-50">Bloquer</button>}
                    {account.role !== "admin" && <button type="button" disabled={busyId === account.id} onClick={() => deleteAccount(account.id)} className="inline-flex h-9 items-center gap-2 rounded-sm border border-destructive/40 px-3 text-[11px] text-destructive disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" />Supprimer</button>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}