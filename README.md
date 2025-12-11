# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Supabase

- Variáveis de ambiente em `.env`:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
- Cliente centralizado em `src/integrations/supabase/client.ts`.
- Tipos gerados em `src/integrations/supabase/types.ts`.
- Exemplo de uso:

```ts
import { supabase } from "@/integrations/supabase/client";

const { data, error } = await supabase
  .from("veiculos")
  .select("*, lojas(nome)")
  .order("created_at", { ascending: false });
```

Para desenvolvimento, inicie com `npm run dev` e acesse `http://localhost:8080/`.

## PHP + MySQL

- Arquivos em `php/` com autenticação por sessão e CRUD de lojas/veículos.
- Configuração de banco em `php/config.php` via variáveis de ambiente `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`.
- Esquema MySQL em `mysql/schema.sql`.
- Páginas:
  - `php/login.php` e `php/register.php`
  - `php/dashboard.php` lista veículos com filtros
  - `php/lojas.php` e `php/veiculos.php` para cadastro/edição
- Como iniciar no WAMP:
  - Importe `mysql/schema.sql` no MySQL
  - Acesse `http://localhost/apps/php/index.php`

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
