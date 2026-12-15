import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { hasPackageFeature } from "@/lib/registration-catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/weddings/$weddingId/budget")({
  head: () => ({ meta: [{ title: "Budget — The Unique Invite" }] }),
  component: BudgetPage,
});

const EMPTY_ITEM = { title: "", category: "Lieu", planned_amount: "", paid_amount: "", due_date: "", paid: false };

function BudgetPage() {
  const { weddingId } = Route.useParams();
  const { user } = useAuth();
  const isPremium = user?.role === "admin" || hasPackageFeature(user?.packageKey, "premium");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isPremium) {
      setLoading(false);
      return;
    }
    let alive = true;
    apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/budget`)
      .then(({ items: result }) => { if (alive) setItems(result); })
      .catch((error) => { if (alive) toast.error(error.message || "Impossible de charger le budget"); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [weddingId, isPremium]);

  const reload = async () => {
    const { items: result } = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/budget`);
    setItems(result);
  };

  const addItem = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) return toast.error("Indiquez le titre du poste");
    setSaving(true);
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/budget`, {
        method: "POST",
        body: { ...form, planned_amount: Number(form.planned_amount || 0), paid_amount: Number(form.paid_amount || 0) },
      });
      setForm(EMPTY_ITEM);
      await reload();
      toast.success("Poste budgétaire ajouté");
    } catch (error) {
      toast.error(error.message || "Ajout impossible");
    } finally {
      setSaving(false);
    }
  };

  const togglePaid = async (item) => {
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/budget/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        body: { paid: !item.paid },
      });
      await reload();
    } catch (error) {
      toast.error(error.message || "Modification impossible");
    }
  };

  const removeItem = async (item) => {
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/budget/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      await reload();
      toast.success("Poste supprimé");
    } catch (error) {
      toast.error(error.message || "Suppression impossible");
    }
  };

  if (!isPremium) {
    return (
      <section className="max-w-xl border-y border-border py-8">
        <p className="label-caps">Fonction Premium</p>
        <h2 className="mt-2 font-heading text-[24px]">Gestion du budget</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">Suivez les dépenses prévues, les paiements et les échéances avec le pack Premium.</p>
        <a href="https://wa.me/212638508853" className="mt-4 inline-flex text-[12px] uppercase tracking-[0.12em] text-[#99573a] underline underline-offset-4">Passer au Premium</a>
      </section>
    );
  }

  const planned = items.reduce((sum, item) => sum + item.planned_amount, 0);
  const paid = items.reduce((sum, item) => sum + item.paid_amount, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[["Prévu", planned], ["Versé", paid], ["Reste", planned - paid]].map(([label, amount]) => (
          <div key={label} className="border border-border bg-card p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
            <p className="mt-1 font-heading text-[22px]">{amount.toFixed(2)} MAD</p>
          </div>
        ))}
      </div>

      <section className="border border-border bg-card p-5">
        <h2 className="font-heading text-[20px]">Ajouter un poste</h2>
        <form onSubmit={addItem} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Input className="lg:col-span-2" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Titre" />
          <Input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="Catégorie" />
          <Input type="number" min="0" step="0.01" value={form.planned_amount} onChange={(event) => setForm({ ...form, planned_amount: event.target.value })} placeholder="Prévu MAD" />
          <Input type="number" min="0" step="0.01" value={form.paid_amount} onChange={(event) => setForm({ ...form, paid_amount: event.target.value })} placeholder="Versé MAD" />
          <Input type="date" value={form.due_date} onChange={(event) => setForm({ ...form, due_date: event.target.value })} />
          <Button type="submit" disabled={saving || loading} className="sm:col-span-2 lg:col-span-6"><Plus className="h-4 w-4" />Ajouter</Button>
        </form>
      </section>

      <section className="overflow-hidden border border-border">
        {loading ? <p className="p-5 text-[13px] text-muted-foreground">Chargement…</p> : items.length === 0 ? <p className="p-5 text-[13px] text-muted-foreground">Aucun poste budgétaire pour le moment.</p> : (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <article key={item.id} className="grid gap-3 bg-card px-4 py-3 sm:grid-cols-[1fr_120px_110px_110px_auto] sm:items-center">
                <div><p className="text-[14px]">{item.title}</p><p className="text-[12px] text-muted-foreground">{item.category}{item.due_date ? ` · échéance ${item.due_date}` : ""}</p></div>
                <p className="text-[12px]">Prévu: {item.planned_amount.toFixed(2)} MAD</p>
                <p className="text-[12px]">Versé: {item.paid_amount.toFixed(2)} MAD</p>
                <label className="flex items-center gap-2 text-[12px]"><input type="checkbox" checked={item.paid} onChange={() => togglePaid(item)} /> Payé</label>
                <Button type="button" variant="ghost" size="icon" aria-label={`Supprimer ${item.title}`} onClick={() => removeItem(item)}><Trash2 className="h-4 w-4" /></Button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
