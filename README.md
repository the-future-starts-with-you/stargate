Technická specifikace a zadání pro vývoj: AstroAI

Verze: 2.0
Datum: 3. 8. 2025

Cíl dokumentu: Tento dokument poskytuje komplexní a finalizované zadání pro vytvoření první verze (MVP) webové aplikace AstroAI, optimalizované pro rychlý a úspěšný launch.

1. Souhrn projektu

AstroAI je moderní webová aplikace pro ženy ve věku 20-65 let, které se zajímají o astrologii a osobní rozvoj. Jejím cílem je poskytnout personalizovaný a intuitivní zážitek, který kombinuje klasickou astrologii s umělou inteligencí. Klíčovou konkurenční výhodou je AI Astrolog, který poskytuje personalizované výklady na základě aktuální životní situace. Aplikace bude spuštěna jako freemium model.

2. Uživatel a User Stories

Persona: Klára, 28 let, pracuje v marketingu, aktivní na Instagramu. Hledá nové způsoby, jak porozumět sobě a svým vztahům. Očekává moderní a vizuálně přitažlivý design.

User Stories (Uživatelské scénáře):

    Jako nový uživatel se chci rychle přihlásit přes Google účet, abych nemusela vyplňovat registrační formulář.

Jako uživatel chci zadat datum, čas a místo narození pro získání osobního horoskopu.

Na hlavní stránce chci vidět přehled svého horoskopu ("Velká trojka") s krátkým popisem.

Chci uložit údaje o partnerovi, abych je nemusela zadávat opakovaně.

Chci porovnat horoskopy s partnerem, abych viděla naši kompatibilitu.

Chci se zeptat AI na konkrétní otázku o kariéře a získat personalizovanou odpověď.

Chci sdílet hezkou grafiku se svou "Velkou trojkou" na Instagramu.

3. Funkční požadavky (MVP)

3.1. Uživatelský účet a Onboarding

    Autentizace: Implementovat přihlášení a registraci výhradně přes Google OAuth. Uložit uživatelská data (jméno, e-mail, UID) do Firestore.

Zadání porodních údajů: Po první registraci se zobrazí modální okno pro zadání data, času a místa narození. Místo narození bude využívat Google Places API pro přesné souřadnice.

Uživatelský profil: Sekce "Můj účet" pro úpravu údajů. Možnost přidávat a spravovat profily dalších osob.

3.2. Osobní horoskop

    Zobrazení: Na dashboardu zobrazit "Velkou trojku" (Slunce, Měsíc, Ascendent) a "Planety osobnosti" (Venuše, Mars) s ikonou znamení a krátkým popisem. Vizuál horoskopu jako zjednodušené SVG kolo.

Výpočty: Využít JS knihovnu (astrolog.js nebo ekvivalent) pro výpočet pozic planet.

3.3. Partnerská kompatibilita (Synastrie)

    Proces: Uživatel vybere svůj profil a jeden z uložených profilů. Aplikace vypočítá horoskopy pro obě osoby.

Zobrazení výsledků: Porovnání "Velké trojky". Celkové skóre kompatibility v klíčových oblastech jako procentuální ukazatel. Stručný slovní souhrn nejdůležitějších aspektů.

3.4. Bezpečný AI Astrolog (Přepracováno)

    Uživatelské rozhraní: Namísto volného textového pole vybere uživatel z předdefinovaných "Životních oblastí" (např. "Kariéra," "Vztahy") a poté z "Konkrétních otázek" (např. "Je vhodná změna práce?"). Historie dotazů a odpovědí bude pod formulářem.

Technický proces:

    Frontend odešle na backend userId a ID vybrané otázky.

    Backend načte porodní údaje uživatele z Firestore.

Backend sestaví 

strukturovaný prompt pro Gemini API, který obsahuje kontext (role astrologa), astrologická data uživatele a text předdefinované otázky. Tím se minimalizuje riziko škodlivého vstupu.

Backend přijme odpověď od API, uloží ji do databáze a odešle na frontend.

3.5. Sociální sdílení

    Funkčnost: U klíčových prvků (Velká trojka, Partnerské skóre) bude ikona "Sdílet".

Generování obrázku: Na frontendu se pomocí html-to-image vygeneruje obrázek s předdefinovanou šablonou (1080x1920px).

Proces sdílení: Na mobilu se aktivuje Web Share API. Na desktopu se zobrazí dialog s náhledem a tlačítky "Stáhnout obrázek" a "Zkopírovat odkaz".

4. Nefunkční požadavky a Technologický stack

    Design: Aplikace musí být plně responzivní s prioritou na mobilní zařízení (mobile-first).

Výkon: Doba načítání klíčových stránek pod 2 sekundy. Interakce musí být plynulé.

Zabezpečení: Všechny API klíče musí být bezpečně uloženy na backendu. Nutná validace všech vstupů od uživatele.

Prohlížeče: Zaručit plnou funkčnost v posledních dvou verzích prohlížečů Chrome, Firefox, Safari a Edge.

Technologický stack:

    Frontend: React.js (s Vite.js), Tailwind CSS.

Backend: Node.js s frameworkem Express.js.

Databáze a Auth: Google Firebase (Firestore, Authentication).

API: Google Places API, Gemini API.

Knihovny: astrolog.js, html-to-image, date-fns.
