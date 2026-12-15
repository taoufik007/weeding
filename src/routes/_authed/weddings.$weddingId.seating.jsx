import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Armchair, Crown, Plus, Search, Trash2, UtensilsCrossed, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";
import { hasPackageFeature } from "@/lib/registration-catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/weddings/$weddingId/seating")({
  head: () => ({ meta: [{ title: "Plan de table — The Unique Invite" }] }),
  component: SeatingPage,
});

function SeatingPage() {
  const { weddingId } = Route.useParams();
  const { user } = useAuth();
  const isPremium = user?.role === "admin" || hasPackageFeature(user?.packageKey, "premium");
  const [tables, setTables] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [guests, setGuests] = useState([]);
  const [tableName, setTableName] = useState("");
  const [capacity, setCapacity] = useState("8");
  const [loading, setLoading] = useState(true);
  const [selectedGuestIds, setSelectedGuestIds] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!isPremium) { setLoading(false); return; }
    let alive = true;
    Promise.all([
      apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating`),
      apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests`),
    ]).then(([seating, guestResult]) => {
      if (!alive) return;
      setTables(seating.tables);
      setAssignments(seating.assignments);
      setGuests(guestResult.guests);
    }).catch((error) => { if (alive) toast.error(error.message || "Impossible de charger le plan de table"); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [weddingId, isPremium]);

  const reload = async () => {
    const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating`);
    setTables(result.tables);
    setAssignments(result.assignments);
  };

  const addTable = async (event) => {
    event.preventDefault();
    if (!tableName.trim()) return toast.error("Choisissez un nom pour votre table");
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/tables`, {
        method: "POST",
        body: { name: tableName.trim(), capacity: Number(capacity), sort_order: tables.length },
      });
      setTableName("");
      await reload();
      toast.success("La table a été dressée");
    } catch (error) { toast.error(error.message || "Ajout impossible"); }
  };

  const removeTable = async (table) => {
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/tables/${encodeURIComponent(table.id)}`, { method: "DELETE" });
      await reload();
      toast.success("Table retirée");
    } catch (error) { toast.error(error.message || "Suppression impossible"); }
  };

  const assignGuest = async (tableId) => {
    if (!selectedGuestIds.length) return toast("Sélectionnez un ou plusieurs invités", { icon: "👤" });
    try {
      for (const guestId of selectedGuestIds) {
        await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/assignments`, {
          method: "POST", body: { table_id: tableId, guest_id: guestId },
        });
      }
      setSelectedGuestIds([]);
      await reload();
      toast.success(`${selectedGuestIds.length} invité(s) placé(s)`);
    } catch (error) { toast.error(error.message || "Placement impossible"); }
  };

  const removeAssignment = async (assignment) => {
    try {
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/assignments/${encodeURIComponent(assignment.id)}`, { method: "DELETE" });
      await reload();
      toast("Invité replacé sur la liste", { icon: "↩" });
    } catch (error) { toast.error(error.message || "Retrait impossible"); }
  };

  const moveGuest = async (guestId, fromAssignment, targetTableId) => {
    try {
      if (fromAssignment) {
        await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/assignments/${encodeURIComponent(fromAssignment.id)}`, { method: "DELETE" });
      }
      await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/assignments`, {
        method: "POST", body: { table_id: targetTableId, guest_id: guestId },
      });
      await reload();
      toast.success("Invité déplacé");
    } catch (error) { toast.error(error.message || "Déplacement impossible"); }
  };

  const moveTable = async (sourceTableId, targetTableId) => {
    const sourceIndex = tables.findIndex((table) => table.id === sourceTableId);
    const targetIndex = tables.findIndex((table) => table.id === targetTableId);
    if (sourceIndex < 0 || targetIndex < 0) return;
    const reordered = [...tables];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    setTables(reordered);
    try {
      await Promise.all(reordered.map((table, index) => apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/seating/tables/${encodeURIComponent(table.id)}`, {
        method: "PATCH", body: { sort_order: index },
      })));
      toast.success("Tables repositionnées");
    } catch (error) { toast.error(error.message || "Réorganisation impossible"); await reload(); }
  };

  if (!isPremium) {
    return (
      <section className="relative overflow-hidden rounded-[2rem] border border-[#d6b370]/30 bg-[#0f241b] px-8 py-14 text-[#f6efe0]">
        <Sparkles className="absolute right-8 top-8 h-14 w-14 text-[#d6b370]/20" />
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#d6b370]">Expérience Premium</p>
        <h2 className="mt-3 font-heading text-[34px]">Votre plan de table</h2>
        <p className="mt-3 max-w-md text-[14px] leading-7 text-[#f6efe0]/65">Composez la salle, accueillez chaque famille et placez tous vos invités.</p>
        <a href="https://wa.me/212638508853" className="mt-6 inline-flex rounded-full bg-[#d6b370] px-5 py-3 text-[11px] uppercase tracking-[0.16em] text-[#10281f]">Passer au Premium</a>
      </section>
    );
  }

  const assignedGuestIds = new Set(assignments.map((assignment) => assignment.guest_id));
  const unassignedGuests = guests.filter((guest) => !assignedGuestIds.has(guest.id));
  const visibleGuests = unassignedGuests.filter((guest) => guest.full_name.toLowerCase().includes(search.trim().toLowerCase()));
  const seatedCount = assignments.length;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[28px] bg-[#10281f] px-5 py-6 text-[#f7efde] sm:px-7">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#d6b370]/10" />
        <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full border border-[#d6b370]/10" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#d6b370]">Salon du mariage</p>
            <h2 className="mt-2 font-heading text-[clamp(28px,4vw,42px)] font-normal">Votre plan de table</h2>
          </div>
          <div className="flex gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3"><p className="text-[19px]">{tables.length}</p><p className="text-[9px] uppercase tracking-[0.14em] text-white/50">Tables</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3"><p className="text-[19px]">{seatedCount}</p><p className="text-[9px] uppercase tracking-[0.14em] text-white/50">Placés</p></div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="h-fit rounded-[24px] border border-[#d6b370]/25 bg-[#fbf8f1] p-4 shadow-[0_18px_50px_-38px_rgba(50,38,20,0.55)]">
          <div className="flex items-center justify-between">
            <div><p className="text-[9px] uppercase tracking-[0.22em] text-[#9a7c48]">Liste des invités</p><h3 className="mt-1 font-heading text-[21px] text-[#173a2d]">À placer</h3></div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#173a2d] text-[11px] text-[#e7c978]">{unassignedGuests.length}</span>
          </div>

          <div className="relative mt-4"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#173a2d]/40" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher" className="h-9 rounded-full border-[#173a2d]/10 pl-9 text-[12px]" /></div>

          <div className="mt-3 max-h-[310px] space-y-1.5 overflow-y-auto pr-1">
            {visibleGuests.map((guest) => (
              <motion.button
                layout
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                key={guest.id} type="button"
                draggable
                onDragStart={(event) => event.dataTransfer.setData("application/x-wedding-guest", guest.id)}
                onClick={() => setSelectedGuestIds((current) => current.includes(guest.id) ? current.filter((id) => id !== guest.id) : [...current, guest.id])}
                className={`group flex w-full cursor-grab items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all active:cursor-grabbing ${selectedGuestIds.includes(guest.id) ? "border-[#b9975b] bg-[#173a2d] text-white shadow-lg" : "border-transparent bg-white text-[#173a2d] hover:border-[#d6b370]/50 hover:-translate-y-0.5"}`}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] ${selectedGuestIds.includes(guest.id) ? "bg-[#d6b370] text-[#173a2d]" : "bg-[#edf0e9]"}`}>{selectedGuestIds.includes(guest.id) ? "✓" : guest.full_name.charAt(0).toUpperCase()}</span>
                <span className="min-w-0"><span className="block truncate text-[12.5px] font-medium">{guest.full_name}</span><span className={`block text-[10px] ${selectedGuestIds.includes(guest.id) ? "text-white/55" : "text-muted-foreground"}`}>{guest.party_size > 1 ? `${guest.party_size} convives` : "1 convive"}</span></span>
              </motion.button>
            ))}
            {visibleGuests.length === 0 && <p className="py-8 text-center text-[12px] text-[#173a2d]/45">Tous les invités sont placés.</p>}
          </div>

          <AnimatePresence>
            {selectedGuestIds.length > 0 && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="mt-3 rounded-xl bg-[#d6b370]/15 px-3 py-2 text-[11px] text-[#173a2d]"><Crown className="mr-1.5 inline h-3.5 w-3.5 text-[#9a7c48]" />{selectedGuestIds.length} invité(s) sélectionné(s) — choisissez une table</motion.div>}
          </AnimatePresence>

          <form onSubmit={addTable} className="mt-4 border-t border-[#173a2d]/10 pt-4">
            <p className="text-[9px] uppercase tracking-[0.18em] text-[#173a2d]/50">Nouvelle table</p>
            <Input value={tableName} onChange={(event) => setTableName(event.target.value)} placeholder="Ex. Famille & amis" className="mt-2 h-9 rounded-xl border-[#173a2d]/10 bg-white text-[12px]" />
            <div className="mt-2 flex gap-2"><Input type="number" min="1" max="50" value={capacity} onChange={(event) => setCapacity(event.target.value)} className="h-9 w-20 rounded-xl border-[#173a2d]/10 bg-white text-[12px]" /><Button type="submit" className="h-9 flex-1 rounded-xl bg-[#173a2d] text-[10px] uppercase tracking-[0.12em] text-[#e7c978]"><Plus className="mr-1.5 h-3.5 w-3.5" />Dressser</Button></div>
          </form>
        </aside>

        <div className="relative min-h-[520px] overflow-hidden rounded-[28px] border border-[#173a2d]/10 bg-[radial-gradient(circle_at_center,rgba(214,179,112,0.12),transparent_35%),linear-gradient(145deg,#faf8f2,#eee9dc)] p-5 sm:p-7">
          <div className="pointer-events-none absolute inset-5 rounded-[20px] border border-dashed border-[#173a2d]/10" />
          {loading ? (
            <div className="grid h-full place-items-center text-[12px] text-[#173a2d]/50"><span className="animate-pulse">Préparation de la salle…</span></div>
          ) : tables.length === 0 ? (
            <div className="grid h-full min-h-[480px] place-items-center text-center"><div><div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-dashed border-[#d6b370] bg-white/60"><UtensilsCrossed className="h-7 w-7 text-[#9a7c48]" /></div><h3 className="mt-5 font-heading text-[24px] text-[#173a2d]">La salle est prête</h3><p className="mt-1 text-[12px] text-[#173a2d]/55">Ajoutez votre première table depuis la liste.</p></div></div>
          ) : (
            <motion.div layout className="relative z-10 flex min-h-[480px] flex-wrap items-center justify-center gap-x-8 gap-y-2">
              {tables.map((table, tableIndex) => {
                const seated = assignments.filter((assignment) => assignment.table_id === table.id);
                const visualSeats = Math.min(Math.max(Number(table.capacity) || 8, 4), 12);
                return (
                  <motion.article layout draggable onDragStart={(event) => event.dataTransfer.setData("application/x-wedding-table", table.id)} onDragOver={(event) => event.preventDefault()} onDrop={async (event) => { event.preventDefault(); const guestId = event.dataTransfer.getData("application/x-wedding-guest"); const assignmentId = event.dataTransfer.getData("application/x-wedding-assignment"); const sourceTableId = event.dataTransfer.getData("application/x-wedding-table"); if (guestId) await moveGuest(guestId, null, table.id); else if (assignmentId) { const assignment = assignments.find((item) => item.id === assignmentId); if (assignment) await moveGuest(assignment.guest_id, assignment, table.id); } else if (sourceTableId && sourceTableId !== table.id) await moveTable(sourceTableId, table.id); }} initial={{ opacity: 0, scale: 0.88, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: tableIndex * 0.08, type: "spring", stiffness: 170, damping: 18 }} key={table.id} className="group relative flex min-h-[260px] w-[280px] shrink-0 cursor-move items-center justify-center">
                    <div className="absolute left-1/2 top-1/2 h-[164px] w-[164px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[12px] border-[#e8dec8] bg-[radial-gradient(circle_at_35%_30%,#fffdf7,#eee5d1)] shadow-[0_20px_35px_-24px_rgba(50,38,20,0.8),inset_0_0_0_1px_rgba(154,124,72,0.18)] transition-transform duration-500 group-hover:scale-[1.03]" />
                    {Array.from({ length: visualSeats }).map((_, index) => {
                      const angle = (index / visualSeats) * Math.PI * 2 - Math.PI / 2;
                      const seatedGuest = seated[index];
                      const left = 50 + Math.cos(angle) * 37;
                      const top = 50 + Math.sin(angle) * 37;
                      return (
                        <motion.div key={index} layout initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute z-20" style={{ left: `${left}%`, top: `${top}%`, transform: "translate(-50%, -50%)" }}>
                          {seatedGuest ? (
                            <button draggable type="button" onDragStart={(event) => { event.dataTransfer.setData("application/x-wedding-assignment", seatedGuest.id); event.dataTransfer.setData("application/x-wedding-guest", seatedGuest.guest_id); }} onClick={() => removeAssignment(seatedGuest)} title="Glisser vers une autre table ou cliquer pour retirer" className="group/chair relative grid h-10 w-10 cursor-grab place-items-center rounded-full border-2 border-[#d6b370] bg-[#173a2d] text-[11px] text-[#f7efde] shadow-[0_8px_18px_-8px_rgba(23,58,45,0.8)] transition-all hover:-translate-y-1 hover:bg-[#b04d35] active:cursor-grabbing"><span>{seatedGuest.guest_name?.charAt(0).toUpperCase()}</span><span className="absolute -bottom-6 left-1/2 hidden max-w-24 -translate-x-1/2 truncate rounded-full bg-[#173a2d] px-2 py-1 text-[8px] text-white shadow-lg group-hover/chair:block">{seatedGuest.guest_name}</span></button>
                          ) : (
                            <button type="button" onClick={() => assignGuest(table.id)} className="group/seat grid h-9 w-9 place-items-center rounded-full border border-dashed border-[#173a2d]/35 bg-[#f9f6ee] text-[#173a2d]/35 transition-all hover:scale-110 hover:border-[#b9975b] hover:bg-[#d6b370]/20 hover:text-[#9a7c48]"><Armchair className="h-4 w-4" /></button>
                          )}
                        </motion.div>
                      );
                    })}
                    <div className="relative z-10 text-center">
                      <div className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-[#173a2d] text-[#d6b370] shadow-lg"><Crown className="h-4 w-4" /></div>
                      <h3 className="font-heading text-[21px] text-[#173a2d]">{table.name}</h3>
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-[#173a2d]/45">{seated.length} / {table.capacity} places</p>
                    </div>
                    <button type="button" onClick={() => removeTable(table)} aria-label={`Supprimer ${table.name}`} className="absolute right-1 top-5 z-30 grid h-8 w-8 place-items-center rounded-full border border-[#173a2d]/10 bg-white/80 text-[#173a2d]/45 opacity-0 shadow-sm transition-all hover:bg-[#b04d35] hover:text-white group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
