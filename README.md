# Data Playground

Interaktywny szablon React + Vite pokazujący dwa sposoby pobierania danych:

- **Supabase** — zapytanie `SELECT` do tabeli `demo_tasks`.
- **REST API** — żądanie `GET` do JSONPlaceholder.

## Uruchomienie

1. Ustaw w pliku `.env` adres projektu Supabase i klucz publishable:

   ```env
   VITE_SUPABASE_URL=https://twoj-projekt.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=twoj-klucz-publishable
   ```

2. W aplikacji rozwiń sekcję konfiguracji Supabase i uruchom podany SQL w SQL
   Editorze projektu. Tworzy on demonstracyjną tabelę z polityką publicznego
   odczytu.
3. Zainstaluj zależności i uruchom frontend:

   ```sh
   npm install
   npm run dev
   ```

Po otwarciu strony uruchom przyciski **Uruchom zapytanie** i **Wyślij żądanie**,
aby zobaczyć odpowiedzi. Żądanie API korzysta z publicznego serwisu
JSONPlaceholder, więc wymaga połączenia z internetem.

Używaj wyłącznie klucza publishable w aplikacji frontendowej. Nie umieszczaj
klucza `service_role` w kodzie klienta ani w zmiennych `VITE_*`.
