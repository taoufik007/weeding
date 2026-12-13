import { Input } from "@/components/ui/input";

const COUNTRIES = [
  "France",
  "Belgique",
  "Suisse",
  "Luxembourg",
  "Royaume-Uni",
  "Irlande",
  "Espagne",
  "Portugal",
  "Italie",
  "Allemagne",
  "Pays-Bas",
  "Autriche",
  "Suède",
  "Danemark",
  "Norvège",
  "Pologne",
  "Grèce",
  "États-Unis",
  "Canada",
  "Mexique",
  "Brésil",
  "Argentine",
  "Maroc",
  "Tunisie",
  "Algérie",
  "Sénégal",
  "Côte d'Ivoire",
  "Cameroun",
  "Liban",
  "Émirats arabes unis",
  "Qatar",
  "Japon",
  "Chine",
  "Inde",
  "Australie",
  "Nouvelle-Zélande",
];

export default function CountryInput({ id = "country", value, onChange, className }) {
  const listId = `${id}-countries`;

  return (
    <>
      <Input
        id={id}
        list={listId}
        value={value}
        onChange={onChange}
        placeholder="Pays"
        autoComplete="country-name"
        className={className}
      />
      <datalist id={listId}>
        {COUNTRIES.map((country) => (
          <option key={country} value={country} />
        ))}
      </datalist>
    </>
  );
}