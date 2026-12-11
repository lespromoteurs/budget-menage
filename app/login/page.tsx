import { sendLink } from "./actions";

const ERRORS: Record<string, string> = {
  courriel: "Ce courriel ne semble pas valide.",
  envoi: "Le lien n'a pas pu être envoyé. Réessaie dans une minute.",
  lien: "Ce lien est expiré ou déjà utilisé. Demande un nouveau lien.",
  refuse: "Ce compte n'a pas accès au budget du ménage.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string }> }) {
  const sp = await searchParams;
  return (
    <main className="login">
      <h1>Budget du ménage</h1>
      {sp.ok ? (
        <p className="notice">Si ce courriel a accès, un lien de connexion vient d'être envoyé. Ouvre-le sur cet appareil.</p>
      ) : (
        <form action={sendLink} className="stack">
          <label htmlFor="email">Ton courriel</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
          <button>Recevoir un lien de connexion</button>
        </form>
      )}
      {sp.e && <p className="error">{ERRORS[sp.e] ?? "Erreur."}</p>}
    </main>
  );
}
