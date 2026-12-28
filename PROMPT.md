# PROMPT DLA CLAUDE CODE - aplikacja do nauki gry na Yamaha PSS-F30

Budujesz aplikację na tablet dla sześcioletniej dziewczynki, która uczy się grać na keyboardzie Yamaha PSS-F30. Rozmawiasz z jej rodzicem. Nie jest programistą i nie zna się na muzyce.

## Jak pracujemy
- Pisz do mnie po polsku, prosto. Teksty w aplikacji też po polsku.
- Pracuj etapami opisanymi niżej. Po każdym etapie ZATRZYMAJ SIĘ, napisz co zrobiłeś, co mam sprawdzić (krótka lista) i czekaj na moje "dalej".
- Na końcu każdego etapu napisz, jaki model Claude Code będzie najlepszy do następnego.
- Najpierw przeczytaj docs/pss-f30.md. To jedyne źródło faktów o keyboardzie. Nie wymyślaj przycisków, numerów brzmień ani funkcji.
- Jeśli czegoś nie wiesz, zapytaj. Nie zgaduj, szczególnie nut.
- Nie dodawaj funkcji, o które nie prosiłem. Pomysły zapisuj w docs/pomysly.md.
- Repozytorium będzie publiczne. Nie zapisuj w nim imienia dziecka, nazwiska, haseł ani instrukcji PDF Yamahy (dodaj docs/instrukcja-yamaha.pdf i docs/zdjecia/ do .gitignore).

## Sprzęt
- Tablet: Xiaomi Redmi Pad SE, Android, ekran 11 cali 1920x1200 (16:10), używany poziomo. W przeglądarce szerokość będzie mniejsza niż 1920 px, więc układ musi się skalować.
- Keyboard: Yamaha PSS-F30, 37 klawiszy, bez MIDI. Aplikacja NIE WIE, co dziecko gra, i nie może sterować keyboardem. Nigdy nie udawaj, że aplikacja ocenia grę.

## Technologia
- PWA: TypeScript + Vite, jak najmniej bibliotek. Instalowana z Chrome na ekran główny, pełny ekran, tylko poziomo.
- Po pierwszym uruchomieniu działa w całości bez internetu (service worker). Nowa wersja pobiera się w tle i włącza dopiero po ponownym uruchomieniu, nigdy w trakcie grania.
- Bez kont, reklam, śledzenia, zewnętrznych czcionek i skryptów. Postęp tylko na tablecie.
- Publikacja: GitHub Pages przez GitHub Actions. Publikacja ma się nie udać, jeśli testy lub walidacja piosenek nie przechodzą.
- Dźwięk: Web Audio. Mowa: Web Speech API z polskim głosem; jeśli głosu nie ma, aplikacja działa bez mowy.

## Zasada najważniejsza: to jest dla sześciolatki
- Może słabo czytać. Każda instrukcja ma obrazek, najwyżej 6-8 słów i czytanie na głos (przycisk głośnika, w ustawieniach także czytanie automatyczne).
- Jedna rzecz na ekranie. Przyciski co najmniej 64 px (główne 96 px), z dużymi odstępami.
- Prosta, spokojna szata: jasne tło, dwa kolory znaczące, bez animowanych ozdób, bez punktów karnych i komunikatów o błędach. Na koniec piosenki krótkie "Brawo!".
- Kolory rąk: prawa ręka niebieski, lewa pomarańczowy, w całej aplikacji. Oprócz koloru zawsze także numer palca lub kształt.

## Ekrany

### 1. Wybór piosenki
- Pięć poziomów: bardzo łatwe, łatwe, średnie, trudne, bardzo trudne. Pokazuj je też gwiazdkami 1-5.
- Kafelki z obrazkiem (proste własne SVG) i tytułem. Osobna, wyraźna półka "Kolędy", także podzielona na poziomy.
- Znaczek przy piosenkach zagranych do końca.

### 2. Wybór trybu
- "Uczę się": bez podkładu, w wolnym tempie. Domyślny.
- "Gram z zespołem": z podkładem keyboardu. Widoczny tylko wtedy, gdy piosenka ma podkład.
- "Posłuchaj": aplikacja sama gra melodię i podświetla klawisze.

### 3. Ustawianie keyboardu krok po kroku
- Jeden krok na ekran: "Najpierw naciśnij to", "Teraz to", "Potem to". Na dole wielki przycisk "Zrobione" i mniejszy "Wróć".
- Na każdym kroku narysowany panel PSS-F30 (własny, uproszczony SVG wg docs/pss-f30.md, bez logo Yamahy). Właściwy przycisk mocno podświetlony, reszta wyszarzona.
- Cały numer wpisujemy na jednym ekranie: "Wpisz 0 4 0", podświetlone wszystkie potrzebne cyfry i jedno "Zrobione". Tempo razem z przyciskiem TEMPO na jednym ekranie i bez pytania o cyferki, bo keyboard pokazuje je tylko chwilę. Przy innych numerach potem pokaż rysunek wyświetlacza: "Widzisz takie cyferki?" z odpowiedziami "Tak" / "Nie". "Nie" wraca do początku tego numeru.
- Funkcje wymagające przytrzymania pokaż jako dwie dłonie: "Trzymaj ten", "i naciśnij ten".
- Kroków NIE piszemy ręcznie. Generuje je jedna funkcja na podstawie pola "keyboard" w piosence, trybu i wybranego tempa. Funkcja ma testy.
- Pierwszy krok zawsze doprowadza keyboard do znanego stanu: wyłącz i włącz (o ile test 1 w docs/pss-f30.md to potwierdzi).
- Pomijaj kroki, które nic nie zmieniają. Piosenki bardzo łatwe w trybie "Uczę się" mają mieć najwyżej 3 kroki (z podkładem może być więcej).
- Kolejność z podkładem: wyłącz i włącz, numer podkładu, numer brzmienia, tempo, tonacja Smart Chord (tylko gdy inna niż SP0), Sync Start. Potwierdź ją testami 3-5.
- Uwzględnij wszystko, czego dana piosenka potrzebuje: brzmienie, podkład, tempo, oktawę, transpozycję, sustain, rodzaj akordów, tonację, głośność podkładu, metronom.
- Na koniec pokaż, gdzie położyć ręce: kciuk na którym klawiszu.
- Przycisk "Już mam ustawione" pozwala pominąć ustawianie.

### 4. Granie
- Pełna klawiatura 37 klawiszy na całą szerokość, układ jak w prawdziwym instrumencie. Na klawiszach nazwy C D E F G A H (domyślnie). W ustawieniach można zmienić na do re mi albo wyłączyć.
- Podświetlony klawisz do naciśnięcia teraz, z numerem palca (1 = kciuk). Następny klawisz zaznaczony delikatnie, obwódką.
- Widać, jak długo trzymać: klawisz lub pasek wypełnia się przez czas trwania nuty.
- Dwie takie same nuty z rzędu muszą wyraźnie mrugnąć osobno.
- Nad klawiaturą pasek z kilkoma następnymi nutami i postępem w piosence.
- Po naciśnięciu Play odliczanie w takcie piosenki (3 albo 4), potem start.
- Sterowanie, duże ikony: od początku, nuta w tył, Play/Pauza, nuta w przód. Przytrzymanie tył/przód przeskakuje całymi taktami. Dotknięcie paska postępu przenosi w dane miejsce.
- Cofanie i przewijanie działa też na pauzie i od razu pokazuje właściwy klawisz.
- Tempo: żółw 50%, pies (cavalier tricolor) 75%, królik 100%. W trybie "Gram z zespołem" tempo wybiera się PRZED ustawianiem keyboardu, bo musi być takie samo w keyboardzie i aplikacji.
- Dodatkowy przełącznik "Czekaj na mnie": aplikacja stoi na nucie, aż dziecko dotknie dużego przycisku "Dalej". Każde dotknięcie to jedna nuta. Obok są przyciski "2s", "3s", "5s", "7s": aplikacja sama przechodzi do następnej nuty co tyle sekund.
- Dźwięk aplikacji w trakcie grania domyślnie wyłączony (gra keyboard), z możliwością włączenia.
- "Gram z zespołem": podkład startuje przez Sync Start z pierwszym akordem lewej ręki. Aplikacja nie słyszy keyboardu, więc odlicza, a w chwili "teraz" dziecko naciska pierwszy klawisz. Daj dwa przyciski do drobnego przesunięcia ("aplikacja się spóźnia" / "aplikacja się spieszy"). Przy pauzie, cofnięciu i na końcu pokaż: "Naciśnij START/STOP", żeby podkład ucichł, i pomóż wystartować razem od nowa.

### Ekran nie może zgasnąć
- Od wejścia w ustawianie keyboardu do wyjścia z piosenki trzymaj Screen Wake Lock. Odzyskuj go po powrocie do aplikacji (visibilitychange) i pokaż rodzicowi w ustawieniach, czy działa.
- Tego, że ktoś naciśnie przycisk zasilania, żadna aplikacja nie zablokuje. Po powrocie piosenka ma być na pauzie w tym samym miejscu.
- Przypadkowy gest "wstecz" nie może zamknąć piosenki: najpierw pauza i pytanie.

### 5. Strefa rodzica
- Wejście przez przytrzymanie ikony 3 sekundy.
- Ustawienia: nazwy klawiszy, czytanie na głos, dźwięk, domyślne tempo.
- Lista wszystkich piosenek ze stanem "do sprawdzenia" / "zatwierdzona". Rodzic odsłuchuje i zatwierdza albo zostawia uwagę.
- Dodanie piosenki z pliku JSON, eksport piosenek i zatwierdzeń.

## Repozytorium piosenek
- Każda piosenka to jeden plik songs/<id>.json. Dodanie pliku wystarcza, żeby pojawiła się w aplikacji; nie wolno wymagać zmian w kodzie.
- Klucze: numery klawiszy 1-37 wg docs/pss-f30.md. Czas w ćwierćnutach (0.5 = ósemka).
- Przykład (początek "Wlazł kotek"):

```json
{
  "wersjaFormatu": 1,
  "id": "wlazl-kotek",
  "tytul": "Wlazł kotek na płotek",
  "poziom": 1,
  "kategoria": "dzieciece",
  "zrodlo": "melodia tradycyjna",
  "zrodlaNut": [],
  "status": "do-sprawdzenia",
  "metrum": "3/4",
  "tempo": 90,
  "przedtakt": 0,
  "keyboard": {
    "brzmienie": 1,
    "oktawa": 0,
    "transpozycja": 0,
    "sustain": false,
    "podklad": {
      "styl": 172,
      "akordy": "smart",
      "tonacja": "SP0",
      "glosnosc": 10
    }
  },
  "prawa": [
    {"start": 0, "czas": 1, "klawisze": [20], "palce": [5]},
    {"start": 1, "czas": 1, "klawisze": [17], "palce": [3]},
    {"start": 2, "czas": 1, "klawisze": [17], "palce": [3]},
    {"start": 3, "czas": 1, "klawisze": [18], "palce": [4]},
    {"start": 4, "czas": 1, "klawisze": [15], "palce": [2]},
    {"start": 5, "czas": 1, "klawisze": [15], "palce": [2]},
    {"start": 6, "czas": 0.5, "klawisze": [13], "palce": [1]},
    {"start": 6.5, "czas": 0.5, "klawisze": [17], "palce": [3]},
    {"start": 7, "czas": 2, "klawisze": [20], "palce": [5]}
  ],
  "lewa": [
    {"start": 0, "czas": 3, "klawisze": [1], "palce": [5]},
    {"start": 3, "czas": 3, "klawisze": [8], "palce": [1]},
    {"start": 6, "czas": 3, "klawisze": [1], "palce": [5]}
  ]
}
```

- W trybie "Uczę się" na poziomach 1-2 pokazuj tylko prawą rękę.
- Walidator (npm run validate-songs) sprawdza: klawisze 1-37; pełne takty; brak nakładania się nut w jednej ręce; numer brzmienia 0-120 i stylu 101-214; zgodność taktu podkładu z metrum; przy podkładzie "smart" lewa ręka to pojedyncze klawisze 1-12, a melodia 13-37; przy "multi" lewa 1-19, melodia 20-37; zgodność z kryteriami poziomu.
- Smart Chord sam dobiera akord do tonacji. Unikaj akordów spoza tonacji albo użyj "multi" (tylko poziomy 4-5).
- Napisz skrypt importu: MIDI lub MusicXML na szkic JSON. Napisz też docs/jak-dodac-piosenke.md dla laika, z gotowym poleceniem do wklejenia w Claude Code.

### Kryteria poziomów
1. Bardzo łatwe: prawa ręka, 5 sąsiednich białych klawiszy, dłoń się nie przesuwa, głównie ćwierćnuty.
2. Łatwe: prawa ręka, do oktawy, najwyżej jeden czarny klawisz, małe przesunięcia dłoni.
3. Średnie: melodia plus jeden klawisz lewej ręki na takt.
4. Trudne: obie ręce, czarne klawisze, ósemki, zmiany pozycji.
5. Bardzo trudne: pełniejsze opracowanie, współbrzmienia, szybsze zmiany akordów.

Ta sama kolęda może mieć kilka wersji (np. bardzo łatwą i średnią) jako osobne pliki połączone polem "grupa".

### Poprawność nut
- Nie zapisuj melodii tylko z pamięci. Dla każdej znajdź co najmniej jedno konkretne źródło nut (najlepiej dwa) i wpisz je w "zrodlaNut". Jeśli źródła się różnią, wybierz wersję najczęściej śpiewaną w Polsce i napisz mi o różnicy.
- Jeśli nie znajdziesz źródła, nie dodawaj piosenki, tylko powiedz.
- Nowa piosenka ma status "do-sprawdzenia" i nie widać jej na ekranie dziecka, dopóki jej nie odsłucham i nie zatwierdzę.
- Tylko melodie tradycyjne lub z domeny publicznej. Nie kopiuj cudzych współczesnych opracowań ani plików; opracowanie (tonacja, palce, akordy) zrób sam. Bez tekstów piosenek.

### Zestaw startowy
Kolędy najpierw, bo trwa okres świąteczny. Poziomy są propozycją: jeśli melodia nie spełnia kryteriów poziomu, uprość ją za moją zgodą albo przenieś wyżej.
- Paczka A (etap 3): Przybieżeli do Betlejem, Dzisiaj w Betlejem, Cicha noc, Wśród nocnej ciszy, Lulajże Jezuniu - każda w wersji najłatwiejszej, jaka brzmi rozpoznawalnie. Do tego Wlazł kotek i Panie Janie na rozgrzewkę.
- Paczka B (etap 5): te same kolędy na poziomie 3 z podkładem oraz Pójdźmy wszyscy do stajenki, Gdy śliczna Panna, Jezus malusieńki, Oj maluśki, Anioł pasterzom mówił, W żłobie leży, Gdy się Chrystus rodzi, Bóg się rodzi (poziom 4), Mizerna cicha (poziom 4).
- Paczka C (po świętach): Kurki trzy, Mam chusteczkę haftowaną, Stary niedźwiedź, Jedzie pociąg (sprawdź prawa), Oda do radości, Dla Elizy - początek (poziom 5).

## Etapy
**Etap 0 - przygotowanie.** Sprawdź narzędzia (git, node, gh) i powiedz, czego brakuje. Przeczytaj docs. Zapytaj mnie o wyniki 7 testów z docs/pss-f30.md, wpisz je tam. Utwórz CLAUDE.md z zasadami z tego pliku i przedstaw krótki plan. Jeszcze bez kodu aplikacji.

**Etap 1 - klawiatura i odtwarzanie.** Projekt, klawiatura 37 klawiszy, silnik odtwarzania z testami (play, pauza, nuta w tył/przód, takty, tempo), piosenka "Wlazł kotek", ekran grania. Czas licz z zegara AudioContext, nie z setInterval.

**Etap 2 - tablet.** PWA, tryb offline, blokada wygaszania, pełny ekran poziomo, publikacja na GitHub Pages. Zgodziłem się na publiczne repozytorium. Zanim je utworzysz, sprawdź, że nie ma w nim danych osobowych, haseł, zdjęć ani PDF-a Yamahy, i powiedz mi, na jakim koncie GitHub powstanie. Podaj mi adres i kroki instalacji na tablecie.

**Etap 3 - ustawianie keyboardu i paczka A.** Rysunek panelu, generator kroków z testami, czytanie na głos, wybór piosenki z poziomami, strefa rodzica z zatwierdzaniem, tryb "Posłuchaj". To jest pierwsza wersja dla dziecka.

**Etap 4 - gram z zespołem.** Podkłady, lewa ręka, zgrywanie w czasie, komunikaty START/STOP.

**Etap 5 - więcej piosenek.** Paczka B, importer MIDI/MusicXML, docs/jak-dodac-piosenke.md.

**Etap 6 - opcjonalnie, tylko na moją prośbę.** Próba słuchania keyboardu przez mikrofon w trybie "Czekaj na mnie": pojedyncze dźwięki, bez podkładu, dźwięk przetwarzany tylko na tablecie i nigdzie nie wysyłany. Najpierw prototyp z pomiarem skuteczności i decyzja, czy warto.

## Kiedy etap jest gotowy
- Testy, typy, walidacja piosenek i build przechodzą.
- Sprawdziłeś widok w proporcjach 16:10 przy szerokości 1280 i 960 px i nic nie wymaga przewijania na ekranie grania.
- Zmiany są w commicie z krótkim polskim opisem.
- Powiedziałeś wprost, czego nie dało się sprawdzić bez tabletu lub keyboardu.

Zacznij od Etapu 0.
