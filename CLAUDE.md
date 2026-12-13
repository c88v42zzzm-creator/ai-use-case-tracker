# AI Use-Case Tracker

Vrabotenite zapišuvaat kako koristat AI na rabota (alatka, oddel, kolku časa nedelno štedat). Menadžer gi pregleduva zapisite, im menuva status i piše komentar. Menadžerot ima i dashboard so brojki.

## Stack

- Frontend: Vite + React (JavaScript) + Tailwind 4 + react-router
- Baza i najava: Supabase (`supabase-js`)
- Hosting: Netlify, se objavuva avtomatski od `main`

## Baza

Tabeli: `departments`, `profiles`, `use_cases`.
Ulogi: `employee` i `manager`.

Pravila za podatocite (se sproveduvaat vo bazata, so constraints, RLS i trigeri):
- `status` može da bide samo: `Idea`, `Testing`, `In use` ili `Rejected`. Nov zapis sekogaš počnuva so `Idea`.
- `ai_tool` može da bide samo: `ChatGPT`, `Claude`, `Copilot`, `Gemini`, `Perplexity` ili `Other`.
- Sekoj nov korisnik e `employee`. `manager` se postavuva račno vo Supabase.
- Vraboten ne smee da gi menuva `status`, `manager_comment` i svojata uloga.

## Struktura na folderite

```
.
├── src/
│   ├── components/      # zaednički UI komponenti
│   │   ├── Header.jsx          # naslov, linkovi (Review i Dashboard samo za menadžer), Log out
│   │   ├── Footer.jsx          # futer so link do GitHub
│   │   ├── ProtectedRoute.jsx  # bez najava → /login
│   │   ├── ManagerRoute.jsx    # ne-menadžer → /my-use-cases (samo prikaz, ne zaštita)
│   │   ├── PublicOnlyRoute.jsx # najaven korisnik → /my-use-cases
│   │   ├── RootRedirect.jsx    # "/" → /my-use-cases ili /login
│   │   ├── UseCaseForm.jsx     # zaednička forma (New i Edit), bez status/manager_comment
│   │   ├── StatusBadge.jsx     # obojena oznaka za status
│   │   ├── ReviewCard.jsx      # use case + status/komentar za menadžer
│   │   └── StatCard.jsx        # kartička na dashboard (naslov, brojka, objasnuvanje)
│   ├── pages/           # ekrani
│   │   ├── Login.jsx           # /login (so demo menadžer)
│   │   ├── Signup.jsx          # /signup
│   │   ├── MyUseCases.jsx      # /my-use-cases (lista na moi, Edit/Delete)
│   │   ├── NewUseCase.jsx      # /my-use-cases/new
│   │   ├── EditUseCase.jsx     # /my-use-cases/:id/edit
│   │   ├── Review.jsx          # /review (samo menadžer): site use cases, filteri
│   │   └── Dashboard.jsx       # /dashboard (samo menadžer): 4 kartički so brojki
│   ├── lib/             # supabase klient i pomošni funkcii
│   │   ├── supabase.js         # klient (samo anon kluč)
│   │   ├── AuthContext.jsx     # sesija, uloga (isManager) i useAuth()
│   │   ├── authErrors.js       # greški od najava na angliski
│   │   ├── useCases.js         # čitanje/pišuvanje use_cases i departments
│   │   ├── useCaseErrors.js    # greški za use cases na angliski
│   │   ├── review.js           # menadžer: site use cases, zapišuvanje status/komentar
│   │   └── dashboard.js        # presmetki za dashboard (po edna funkcija za brojka)
│   ├── App.jsx          # zaedničkiot izgled (Header + Outlet + Footer)
│   ├── index.css        # @import "tailwindcss"
│   └── main.jsx         # ruti (react-router)
├── supabase/
│   ├── migrations/      # SQL za tabeli, RLS i trigeri
│   └── seed.sql         # primeri podatoci (se pušta ednaš vo SQL editor)
├── public/
│   └── _redirects       # /* /index.html 200 (Netlify)
├── .env.example         # iminja na promenlivi, bez vrednosti
├── index.html
├── package.json
└── vite.config.js       # react + @tailwindcss/vite plugin
```

Tailwind 4 se vklučuva preku Vite plugin (`@tailwindcss/vite`), bez `tailwind.config.js`.

## Lokalno startuvanje

```bash
npm install
cp .env.example .env     # pa vnesi vrednosti od Supabase proektot
npm run dev              # lokalen server
npm run build            # produkciski build
npm run preview          # pregled na build-ot
```

Frontendot koristi samo javniot (anon/publishable) Supabase kluč.

Promenlivi na okolinata (isti iminja vo `.env` i vo Netlify):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Netlify

`public/_redirects` go sodrži redot `/* /index.html 200`, za da nema 404 pri direkten pristap ili osvežuvanje na ruta.

## Pravila za rabota

### Jazik
- Site tekstovi vo aplikacijata (kopčinja, naslovi, poraki, greški) se na angliski.

### Git
- Sekoja nova rabota odi na poseben branch: `feature/ime-so-crticki`.
- Nikogaš ne pravi commit ili push direktno na `main`.
- Pred sekoj commit i push mi pokaži go branch-ot, fajlovite i porakata, pa čekaj da kažam „da".
- Nikogaš ne koristi force push.

### Tajni
- `.env` nikogaš ne se komitira. Se komitira samo `.env.example`, bez vrednosti.
- `service_role` klučot nikogaš ne odi vo kodot.

### Bezbednost
- Bezbednosta e vo bazata (RLS politiki i trigeri), ne vo frontendot.
- Sakrivanje kopče ili ruti vo frontendot ne se smeta za zaštita.

### Baza
- SQL za tabelite i pravilata se čuva vo `supabase/migrations/`.
- Sekoja promena na šemata ili pravilata e nova migracija.

### Komunikacija
- Pred golema promena prvo objasni mi go planot so prosti zborovi i čekaj odobrenie.
