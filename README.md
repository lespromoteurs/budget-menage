# Budget du ménage

App web de budget pour Jonathan et Frédérique. Next.js (App Router) sur Vercel, données dans le projet Supabase « finances-perso » alimenté par Plaid.

## Écrans (phase 1)

- **Épargne** (`/`) : reste à épargner ce mois-ci (projection), revenus, dépenses, catégories à surveiller (80 % et plus).
- **Budget** (`/budget`) : revenu prévu et budget par catégorie, par défaut ou pour un mois précis.
- **À classer** (`/a-classer`) : transactions sans catégorie et entrées d'argent classées en transfert. Classement en un clic, avec règle optionnelle.
- **Transactions** (`/transactions`) : liste du mois, changement de catégorie.

## Sécurité

- Connexion par lien envoyé par courriel (Supabase Auth). Seuls les courriels de la table `public.app_users` reçoivent un lien.
- Aucune clé secrète dans l'app : elle n'utilise que la clé publishable. Tout passe par la sécurité au niveau des lignes (RLS), qui ne laisse lire et modifier que les membres de `app_users`.
- Les jetons Plaid (`plaid_items`) restent inaccessibles à l'app.

## Configuration

Variables (voir `.env.example`) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Dans Supabase, Authentication > URL Configuration : mettre l'adresse de l'app dans « Site URL » et ajouter `https://<adresse>/auth/callback` aux « Redirect URLs ».

## Développement

```
npm install
npm run dev
```

## Convention de montants

Plaid : montant positif = argent qui sort, négatif = argent qui entre.
