---
name: new-dashboard-card
description: Koga kje pobaram nova brojka ili kartička na dashboardot (new dashboard card, stat, metric na /dashboard). Kako se dodava kartička so StatCard, presmetka vo src/lib/dashboard.js i SQL za proverka.
---

# Nova kartička na dashboardot

Dashboardot e na `/dashboard` i go gleda samo menadžerot. Rutata e vnatre vo `ManagerRoute` (kako `/review`). Toa e samo prikaz: pravata zaštita e vo bazata, kade menadžerot ima pravo da gi čita site `use_cases` (RLS).

## Pred da počneš
1. Proveri na koja si granka (`git branch --show-current`). Sekoja nova rabota odi na `feature/ime-so-crticki`, nikogaš na `main`.
2. Objasni mi go planot so prosti zborovi: koja brojka, od koi redovi i kolku, i čekaj odobrenie.
3. Ako stranicata `src/pages/Dashboard.jsx` ne postoi, ne ja pravi sama. Kaži mi i pobaraj odobrenie.

## Čekori
1. **Presmetka.** Dodaj ja kako posebna funkcija vo `src/lib/dashboard.js`, edna funkcija po brojka (na primer `getTotalUseCases`, `getHoursSavedInUse`).
   - Podatocite doagjaat od tabelata `use_cases` preku `supabase-js` (klientot od `src/lib/supabase.js`, samo anon kluč; `service_role` nikogaš).
   - Funkcijata vrakja `{ data, error }`, kako ostanatite funkcii vo `src/lib/`.
   - Čitaj samo kolonite što ti trebaat. Presmetkata ne smee da se potpira na lista što e vekje včitana na druga stranica.
   - **Pazi na limitot od 1000 reda.** Supabase vrakja najmnogu 1000 reda po baranje, pa zbir ili brojka od vratenite redovi može tivko da bide pogrešna. Za brojki koristi `select('*', { count: 'exact', head: true })`. Za zbirovi čitaj vo strani so `.range()` dodeka ne se zemat site redovi.
2. **Pravilo za časovi.** Časovite (`hours_saved_per_week`) se brojat samo za status `In use` (`.eq('status', 'In use')`). Ova mora jasno da piše na samata kartička, na primer: "Hours saved per week, counting only use cases with status In use."
3. **Prikaz.** Koristi ja komponentata `src/components/StatCard.jsx` so props `title`, `value`, `description` (naslov, brojka, kratko objasnuvanje). Ako ne postoi, napravi ja prvo i posle toa koristi ja za site kartički. Ne pravi posebni komponenti za sekoja kartička. Pokaži sostojba za včituvanje i za greška, so jasna poraka na angliski, namesto pogrešna brojka (nikogaš ne prikažuvaj 0 koga baranjeto padnalo).
4. **Dodaj ja kartičkata** vo `src/pages/Dashboard.jsx`.
5. **Tekstovi.** Site tekstovi vo aplikacijata se na angliski.
6. **Dokumentacija.** Dodaj gi novite fajlovi vo strukturata vo `CLAUDE.md`.
7. **Proverka na gradenje.** Pušti `npm run build` i prijavi go rezultatot vistinito (i ako padne).

## Brojkata mora da se sovpagja so podatocite
Na krajot daj mi SQL so koj možam da ja proveram brojkata vo Supabase SQL editor. SQL-ot ja koristi istata logika kako funkcijata (isti filter, ista kolona). Na primer, za časovi:

```sql
select coalesce(sum(hours_saved_per_week), 0) as hours_saved_in_use
from public.use_cases
where status = 'In use';
```

Za brojka na zapisi:

```sql
select count(*) as total_use_cases from public.use_cases;
```

SQL editor raboti so polni prava na bazata i gi gleda site redovi, što odgovara na ona što go gleda menadžerot. Ako brojkata na ekranot i rezultatot od SQL-ot se razlikuvaat, toa e greška vo kodot i treba da se popravi pred commit.

## Ne pravi
- Ne menuvaj podatoci od dashboardot (samo čitanje).
- Ne dodavaj tabeli ili koloni bez migracija vo `supabase/migrations/`.
- Ne dodavaj zaštita samo vo frontendot.
- Ne komitiraj ni pushiraj bez da mi pokažeš branch, fajlovi i poraka i da čekaš „da".

## Završen izveštaj
Na krajot kaži mi: koja kartička e dodadena, kako se presmetuva, koi fajlovi se izmeneti, rezultat od `npm run build` i SQL za proverka.
