import { Input } from "@/components/ui/input";

export const PHONE_COUNTRIES = [
  { code: "+93", label: "Afghanistan" }, { code: "+27", label: "Afrique du Sud" }, { code: "+355", label: "Albanie" }, { code: "+213", label: "Algérie" }, { code: "+49", label: "Allemagne" },
  { code: "+376", label: "Andorre" }, { code: "+244", label: "Angola" }, { code: "+1264", label: "Anguilla" }, { code: "+1268", label: "Antigua-et-Barbuda" }, { code: "+599", label: "Antilles néerlandaises" },
  { code: "+966", label: "Arabie saoudite" }, { code: "+54", label: "Argentine" }, { code: "+374", label: "Arménie" }, { code: "+297", label: "Aruba" }, { code: "+61", label: "Australie" },
  { code: "+43", label: "Autriche" }, { code: "+994", label: "Azerbaïdjan" }, { code: "+1242", label: "Bahamas" }, { code: "+973", label: "Bahreïn" }, { code: "+880", label: "Bangladesh" },
  { code: "+1246", label: "Barbade" }, { code: "+32", label: "Belgique" }, { code: "+501", label: "Belize" }, { code: "+229", label: "Bénin" }, { code: "+1441", label: "Bermudes" },
  { code: "+975", label: "Bhoutan" }, { code: "+375", label: "Biélorussie" }, { code: "+591", label: "Bolivie" }, { code: "+387", label: "Bosnie-Herzégovine" }, { code: "+267", label: "Botswana" },
  { code: "+55", label: "Brésil" }, { code: "+673", label: "Brunei" }, { code: "+359", label: "Bulgarie" }, { code: "+226", label: "Burkina Faso" }, { code: "+257", label: "Burundi" },
  { code: "+855", label: "Cambodge" }, { code: "+237", label: "Cameroun" }, { code: "+1", label: "Canada" }, { code: "+238", label: "Cap-Vert" }, { code: "+1345", label: "Îles Caïmans" },
  { code: "+236", label: "République centrafricaine" }, { code: "+56", label: "Chili" }, { code: "+86", label: "Chine" }, { code: "+357", label: "Chypre" }, { code: "+57", label: "Colombie" },
  { code: "+269", label: "Comores" }, { code: "+242", label: "Congo" }, { code: "+243", label: "RD Congo" }, { code: "+682", label: "Îles Cook" }, { code: "+506", label: "Costa Rica" },
  { code: "+225", label: "Côte d'Ivoire" }, { code: "+385", label: "Croatie" }, { code: "+53", label: "Cuba" }, { code: "+599", label: "Curaçao" }, { code: "+45", label: "Danemark" },
  { code: "+253", label: "Djibouti" }, { code: "+1767", label: "Dominique" }, { code: "+1809", label: "République dominicaine" }, { code: "+20", label: "Égypte" }, { code: "+971", label: "Émirats arabes unis" },
  { code: "+593", label: "Équateur" }, { code: "+291", label: "Érythrée" }, { code: "+34", label: "Espagne" }, { code: "+372", label: "Estonie" }, { code: "+1", label: "États-Unis" },
  { code: "+251", label: "Éthiopie" }, { code: "+679", label: "Fidji" }, { code: "+358", label: "Finlande" }, { code: "+33", label: "France" }, { code: "+241", label: "Gabon" },
  { code: "+220", label: "Gambie" }, { code: "+995", label: "Géorgie" }, { code: "+233", label: "Ghana" }, { code: "+350", label: "Gibraltar" }, { code: "+30", label: "Grèce" },
  { code: "+1473", label: "Grenade" }, { code: "+299", label: "Groenland" }, { code: "+590", label: "Guadeloupe" }, { code: "+1671", label: "Guam" }, { code: "+502", label: "Guatemala" },
  { code: "+224", label: "Guinée" }, { code: "+245", label: "Guinée-Bissau" }, { code: "+592", label: "Guyana" }, { code: "+594", label: "Guyane française" }, { code: "+509", label: "Haïti" },
  { code: "+504", label: "Honduras" }, { code: "+852", label: "Hong Kong" }, { code: "+36", label: "Hongrie" }, { code: "+91", label: "Inde" }, { code: "+62", label: "Indonésie" },
  { code: "+353", label: "Irlande" }, { code: "+354", label: "Islande" }, { code: "+972", label: "Israël" }, { code: "+39", label: "Italie" }, { code: "+1876", label: "Jamaïque" },
  { code: "+81", label: "Japon" }, { code: "+962", label: "Jordanie" }, { code: "+7", label: "Kazakhstan" }, { code: "+254", label: "Kenya" }, { code: "+996", label: "Kirghizistan" },
  { code: "+686", label: "Kiribati" }, { code: "+965", label: "Koweït" }, { code: "+266", label: "Lesotho" }, { code: "+371", label: "Lettonie" }, { code: "+961", label: "Liban" },
  { code: "+231", label: "Liberia" }, { code: "+218", label: "Libye" }, { code: "+423", label: "Liechtenstein" }, { code: "+370", label: "Lituanie" }, { code: "+352", label: "Luxembourg" },
  { code: "+853", label: "Macao" }, { code: "+389", label: "Macédoine du Nord" }, { code: "+261", label: "Madagascar" }, { code: "+60", label: "Malaisie" }, { code: "+265", label: "Malawi" },
  { code: "+960", label: "Maldives" }, { code: "+223", label: "Mali" }, { code: "+356", label: "Malte" }, { code: "+212", label: "Maroc" }, { code: "+596", label: "Martinique" },
  { code: "+230", label: "Maurice" }, { code: "+222", label: "Mauritanie" }, { code: "+52", label: "Mexique" }, { code: "+691", label: "Micronésie" }, { code: "+373", label: "Moldavie" },
  { code: "+377", label: "Monaco" }, { code: "+976", label: "Mongolie" }, { code: "+382", label: "Monténégro" }, { code: "+1664", label: "Montserrat" }, { code: "+258", label: "Mozambique" },
  { code: "+95", label: "Myanmar" }, { code: "+264", label: "Namibie" }, { code: "+674", label: "Nauru" }, { code: "+977", label: "Népal" }, { code: "+505", label: "Nicaragua" },
  { code: "+227", label: "Niger" }, { code: "+234", label: "Nigeria" }, { code: "+683", label: "Niue" }, { code: "+47", label: "Norvège" }, { code: "+687", label: "Nouvelle-Calédonie" },
  { code: "+64", label: "Nouvelle-Zélande" }, { code: "+968", label: "Oman" }, { code: "+256", label: "Ouganda" }, { code: "+998", label: "Ouzbékistan" }, { code: "+92", label: "Pakistan" },
  { code: "+680", label: "Palaos" }, { code: "+970", label: "Palestine" }, { code: "+507", label: "Panama" }, { code: "+675", label: "Papouasie-Nouvelle-Guinée" }, { code: "+595", label: "Paraguay" },
  { code: "+31", label: "Pays-Bas" }, { code: "+51", label: "Pérou" }, { code: "+63", label: "Philippines" }, { code: "+48", label: "Pologne" }, { code: "+689", label: "Polynésie française" },
  { code: "+1", label: "Porto Rico" }, { code: "+351", label: "Portugal" }, { code: "+974", label: "Qatar" }, { code: "+40", label: "Roumanie" }, { code: "+44", label: "Royaume-Uni" },
  { code: "+7", label: "Russie" }, { code: "+250", label: "Rwanda" }, { code: "+685", label: "Samoa" }, { code: "+378", label: "Saint-Marin" }, { code: "+221", label: "Sénégal" },
  { code: "+381", label: "Serbie" }, { code: "+248", label: "Seychelles" }, { code: "+232", label: "Sierra Leone" }, { code: "+65", label: "Singapour" }, { code: "+421", label: "Slovaquie" },
  { code: "+386", label: "Slovénie" }, { code: "+252", label: "Somalie" }, { code: "+249", label: "Soudan" }, { code: "+211", label: "Soudan du Sud" }, { code: "+94", label: "Sri Lanka" },
  { code: "+46", label: "Suède" }, { code: "+41", label: "Suisse" }, { code: "+597", label: "Suriname" }, { code: "+963", label: "Syrie" }, { code: "+992", label: "Tadjikistan" },
  { code: "+886", label: "Taïwan" }, { code: "+255", label: "Tanzanie" }, { code: "+235", label: "Tchad" }, { code: "+420", label: "Tchéquie" }, { code: "+216", label: "Tunisie" },
  { code: "+993", label: "Turkménistan" }, { code: "+90", label: "Turquie" }, { code: "+688", label: "Tuvalu" }, { code: "+380", label: "Ukraine" }, { code: "+598", label: "Uruguay" },
  { code: "+678", label: "Vanuatu" }, { code: "+379", label: "Vatican" }, { code: "+58", label: "Venezuela" }, { code: "+84", label: "Vietnam" }, { code: "+967", label: "Yémen" },
  { code: "+260", label: "Zambie" }, { code: "+263", label: "Zimbabwe" },
];

export default function PhoneInput({ id, value = "", onChange, placeholder = "6 12 34 56 78", disabled = false, required = false, autoComplete = "tel" }) {
  const normalized = String(value || "");
  const match = [...PHONE_COUNTRIES].sort((a, b) => b.code.length - a.code.length).find((country) => normalized.startsWith(country.code));
  const code = match?.code || "+212";
  const number = normalized.startsWith(code) ? normalized.slice(code.length).trim() : normalized;

  const updateCode = (nextCode) => onChange(`${nextCode}${number ? ` ${number}` : ""}`);
  const updateNumber = (event) => {
    let digits = event.target.value.replace(/[^0-9 ]/g, "").replace(/\s+/g, "").slice(0, 20);
    const codeDigits = code.replace(/\D/g, "");
    if (digits.startsWith(codeDigits) && digits.length > codeDigits.length + 7) digits = digits.slice(codeDigits.length);
    if (code === "+212" && digits.startsWith("0") && digits.length >= 9) digits = digits.slice(1);
    onChange(`${code} ${digits}`.trim());
  };

  return (
    <div className="flex gap-2">
      <select
        aria-label="Indicatif téléphonique"
        value={code}
        onChange={(event) => updateCode(event.target.value)}
        disabled={disabled}
        className="h-10 w-[112px] shrink-0 rounded-md border border-input bg-background px-2 text-[12px]"
      >
        {PHONE_COUNTRIES.map((country) => (
          <option key={`${country.code}-${country.label}`} value={country.code}>{country.code} · {country.label}</option>
        ))}
      </select>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete={autoComplete}
        value={number}
        onChange={updateNumber}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className="min-w-0 flex-1"
      />
    </div>
  );
}
