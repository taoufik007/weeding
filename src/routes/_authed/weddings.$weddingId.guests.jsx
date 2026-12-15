import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import Papa from "papaparse";
import ExcelJS from "exceljs";
import { Download, FileUp, Plus, Search, BellRing } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useWedding } from "@/hooks/useWedding";
import {
  coupleNames,
  downloadCsv,
  formatShortDate,
  guestsToCsv,
  inviteUrl,
} from "@/lib/wedding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import GuestTable from "@/components/guests/GuestTable";
import GuestDialog from "@/components/guests/GuestDialog";
import RemindDialog from "@/components/guests/RemindDialog";
import { useAuth } from "@/lib/AuthContext";
import { hasPackageFeature } from "@/lib/registration-catalog";

export const Route = createFileRoute("/_authed/weddings/$weddingId/guests")({
  head: () => ({ meta: [{ title: "Invités — The Unique Invite" }] }),
  component: GuestsPage,
});

const FILTERS = [
  { id: "all", label: "Tous" },
  { id: "confirmed", label: "Présents" },
  { id: "pending", label: "En attente" },
  { id: "declined", label: "Absents" },
];

function GuestsPage() {
  const { weddingId } = Route.useParams();
  const { user } = useAuth();
  const canManageGuests = user?.role === "admin" || hasPackageFeature(user?.packageKey, "standard");
  const canRemindGuests = user?.role === "admin" || hasPackageFeature(user?.packageKey, "premium");
  const { wedding } = useWedding(weddingId);
  const [guests, setGuests] = useState([]);
  const [pendingGuests, setPendingGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [remindOpen, setRemindOpen] = useState(false);
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    if (!canManageGuests) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filter !== "all") query.set("status", filter);
      if (search.trim()) query.set("search", search.trim());
      const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests?${query}`);
      setGuests(result.guests);
      setPendingGuests(result.pendingGuests);
    } catch (error) {
      toast.error(error.message || "Impossible de charger les invités");
    } finally {
      setLoading(false);
    }
  }, [weddingId, filter, search, canManageGuests]);

  useEffect(() => {
    const timer = setTimeout(load, 220);
    return () => clearTimeout(timer);
  }, [load]);

  const pending = pendingGuests;

  const copyInvite = async () => {
    if (!wedding?.slug) return;
    try {
      await navigator.clipboard.writeText(inviteUrl(wedding.slug));
      toast.success("Lien d'invitation copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  const removeGuest = async (guest) => {
    try {
      await apiRequest(`/api/guests/${encodeURIComponent(guest.id)}`, { method: "DELETE" });
      toast.success(`${guest.full_name} a été retiré de la liste`);
      load();
    } catch (error) {
      toast.error(error.message || "Suppression impossible");
    }
  };

  const downloadTemplate = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "The Unique Invite";
      const sheet = workbook.addWorksheet("Invités", { views: [{ state: "frozen", ySplit: 1 }] });
      sheet.columns = [
        { header: "Nom", key: "full_name", width: 24 },
        { header: "Statut", key: "status", width: 16 },
        { header: "Convives", key: "party_size", width: 12 },
        { header: "Email", key: "email", width: 28 },
        { header: "Téléphone", key: "phone", width: 20 },
        { header: "Adresse", key: "address_line", width: 30 },
        { header: "Code postal", key: "postal_code", width: 14 },
        { header: "Ville", key: "city", width: 18 },
        { header: "Pays", key: "country", width: 16 },
        { header: "Message", key: "message", width: 32 },
      ];
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF173A2D" } };
      sheet.getRow(1).alignment = { vertical: "middle" };
      sheet.addRow({ full_name: "Exemple: Sofia Martin", status: "En attente", party_size: 1, email: "sofia@example.com", phone: "+212 600 000 000", address_line: "12 rue des Lilas", postal_code: "20000", city: "Casablanca", country: "Maroc", message: "" });
      for (let row = 2; row <= 501; row += 1) {
        sheet.getCell(`B${row}`).dataValidation = {
          type: "list",
          allowBlank: true,
          formula1: '"En attente,Présent,Absent"',
          showErrorMessage: true,
          errorTitle: "Statut invalide",
          error: "Choisissez En attente, Présent ou Absent.",
        };
      }
      sheet.getColumn("C").dataValidation = {
        type: "whole",
        operator: "between",
        formulae: [1, 20],
        allowBlank: true,
        showErrorMessage: true,
        errorTitle: "Convives invalide",
        error: "Saisissez un nombre entre 1 et 20.",
      };
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "modele-excel-invites.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("Modèle Excel téléchargé");
    } catch (error) {
      toast.error(error.message || "Impossible de créer le modèle Excel");
    }
  };

  const exportCsv = () => {
    if (guests.length === 0) {
      toast.error("Aucun invité à exporter");
      return;
    }
    downloadCsv(`invites-${wedding?.slug || "noces"}.csv`, guestsToCsv(guests));
  };

  const importCsv = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);

    if (/\.xlsx$/i.test(file.name)) {
      const importExcel = async () => {
        try {
          const workbook = new ExcelJS.Workbook();
          await workbook.xlsx.load(await file.arrayBuffer());
          const sheet = workbook.worksheets[0];
          if (!sheet) throw new Error("Le fichier Excel ne contient aucune feuille.");
          const headers = {};
          sheet.getRow(1).eachCell((cell, columnNumber) => {
            const header = String(cell.value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
            headers[header] = columnNumber;
          });
          const value = (row, ...keys) => {
            for (const key of keys) {
              const columnNumber = headers[key];
              if (columnNumber) {
                const cell = row.getCell(columnNumber);
                const result = cell.value;
                if (result != null) return String(result.text || result).trim();
              }
            }
            return "";
          };
          const guestsToImport = [];
          sheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return;
            const fullName = value(row, "nom", "nomcomplet", "fullname");
            if (!fullName || /^Exemple:/i.test(fullName)) return;
            const statusValue = value(row, "statut", "status").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
            const status = ["present", "confirmed", "presente"].includes(statusValue) ? "confirmed" : ["absent", "declined", "refuse"].includes(statusValue) ? "declined" : "pending";
            guestsToImport.push({
              full_name: fullName,
              email: value(row, "email", "courriel"),
              phone: value(row, "telephone", "phone", "tel"),
              address_line: value(row, "adresse", "address", "adresseline"),
              postal_code: value(row, "codepostal", "postalcode"),
              city: value(row, "ville", "city"),
              country: value(row, "pays", "country"),
              status,
              party_size: Number(value(row, "convives", "partysize")) || 1,
              message: value(row, "message"),
            });
          });
          if (!guestsToImport.length) throw new Error("Aucun invité trouvé dans le fichier Excel.");
          const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests/import`, { method: "POST", body: { guests: guestsToImport } });
          toast.success(`${result.imported} invité(s) importé(s)`);
          await load();
        } catch (error) {
          toast.error(error.message || "Import Excel impossible");
        } finally {
          setImporting(false);
          event.target.value = "";
        }
      };
      importExcel();
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[^a-z0-9]/g, ""),
      complete: async ({ data, errors }) => {
        try {
          if (errors.length) throw new Error("Le fichier CSV contient des lignes mal formées.");
          const guestsToImport = data.map((row) => {
            const value = (...keys) => keys.map((key) => row[key]).find((item) => item != null) || "";
            const statusValue = value("statut", "status").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
            const status = ["present", "confirmed"].includes(statusValue) ? "confirmed" : ["absent", "declined", "refuse"].includes(statusValue) ? "declined" : "pending";
            return {
              full_name: value("nom", "nomcomplet", "fullname").trim(),
              email: value("email", "courriel").trim(),
              phone: value("telephone", "phone", "tel").trim(),
              address_line: value("adresse", "address", "adresseline").trim(),
              postal_code: value("codepostal", "postalcode").trim(),
              city: value("ville", "city").trim(),
              country: value("pays", "country").trim(),
              status,
              party_size: Number(value("convives", "partysize")) || 1,
              message: value("message").trim(),
            };
          }).filter((guest) => guest.full_name);
          if (!guestsToImport.length) throw new Error("Aucun nom d'invité n'a été trouvé dans le fichier.");
          const result = await apiRequest(`/api/weddings/${encodeURIComponent(weddingId)}/guests/import`, { method: "POST", body: { guests: guestsToImport } });
          toast.success(`${result.imported} invité(s) importé(s)`);
          await load();
        } catch (error) {
          toast.error(error.message || "Import CSV impossible");
        } finally {
          setImporting(false);
          event.target.value = "";
        }
      },
      error: () => {
        toast.error("Lecture du fichier CSV impossible");
        setImporting(false);
        event.target.value = "";
      },
    });
  };

  if (!canManageGuests) {
    return (
      <section className="max-w-xl border-y border-border py-8">
        <p className="label-caps">Fonction Standard</p>
        <h2 className="mt-2 font-heading text-[24px]">Gestion des invités</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">La liste des invités, les réponses et les exports sont inclus dans les packs Standard et Premium.</p>
        <a href="https://wa.me/212638508853" className="mt-4 inline-flex text-[12px] uppercase tracking-[0.12em] text-[#99573a] underline underline-offset-4">Contacter notre équipe</a>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-[24px]">Liste des invités</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {guests.length} foyer(s) affiché(s){wedding ? ` · ${coupleNames(wedding)}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input id="guest-csv-import" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={importCsv} className="sr-only" />
          <Button variant="outline" onClick={downloadTemplate} className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            <Download className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
            Modèle Excel
          </Button>
          <Button variant="outline" onClick={() => document.getElementById("guest-csv-import")?.click()} disabled={importing} className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            <FileUp className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />{importing ? "Import…" : "Importer CSV Excel"}
          </Button>
          <Button variant="outline" onClick={exportCsv} className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]">
            <Download className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
            Export CSV
          </Button>
          {canRemindGuests && (
            <Button
              variant="outline"
              onClick={() => setRemindOpen(true)}
              disabled={pending.length === 0}
              className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
            >
              <BellRing className="mr-2 h-3.5 w-3.5" strokeWidth={1.6} />
              Relancer ({pending.length})
            </Button>
          )}
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            className="h-9 rounded-sm text-[11.5px] uppercase tracking-[0.12em]"
          >
            <Plus className="mr-2 h-3.5 w-3.5" strokeWidth={1.8} />
            Ajouter
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un invité"
            className="h-9 pl-9 text-[13px]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] transition-colors ${
                filter === item.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-sm border border-border bg-secondary/40" />
          ))}
        </div>
      ) : (
        <GuestTable
          guests={guests}
          onEdit={(guest) => {
            setEditing(guest);
            setDialogOpen(true);
          }}
          onDelete={removeGuest}
          onCopyInvite={copyInvite}
        />
      )}

      <p className="text-[12px] text-muted-foreground">
        Astuce : partagez votre lien unique, chaque invité s'enregistre lui-même avec ses
        coordonnées. Vous pouvez aussi ajouter un invité manuellement.
        {wedding?.rsvp_deadline
          ? ` Réponses attendues avant le ${formatShortDate(wedding.rsvp_deadline)}.`
          : ""}
      </p>

      <GuestDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        guest={editing}
        weddingId={weddingId}
        onSaved={load}
      />

      {canRemindGuests && <RemindDialog open={remindOpen} onOpenChange={setRemindOpen} guests={pending} wedding={wedding} onReminded={load} />}
    </div>
  );
}