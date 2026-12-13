import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth/AuthLayout";

export const Route = createFileRoute("/mfa")({ ssr: false, component: MfaUnavailablePage });

function MfaUnavailablePage() {
	return (
		<AuthLayout title="Vérification indisponible" subtitle="La double authentification n'est pas activée pour les comptes MariaDB.">
			<Link to="/login" className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-foreground text-sm text-background">
				Retour à la connexion
			</Link>
		</AuthLayout>
	);
}