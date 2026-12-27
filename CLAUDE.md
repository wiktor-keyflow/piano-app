# Aplikacja do nauki gry na Yamaha PSS-F30

PWA na tablet dla sześcioletniego dziecka. Pełna specyfikacja: `PROMPT.md` (przed każdym etapem przeczytaj jego opis i opisy ekranów, których dotyczy). Fakty o keyboardzie: `docs/pss-f30.md`.

## Stan prac
- Etapy 1-3 zrobione, 1 i 2 zatwierdzone. Etap 3 (ustawianie keyboardu, 5 kolęd, wybór piosenki, strefa rodzica, "Posłuchaj") czeka na sprawdzenie i "dalej". Następny: etap 4.
- Czeka na rodzica: sprawdzenie etapu 3 na tablecie (głos, aktualizacja), zatwierdzenie kolęd i zgoda na uproszczenia (podniesione niskie dźwięki, Cicha noc), wygląd wyświetlacza po TEMPO 080.
- Do etapu 4: generator (`src/kroki.ts`) umie już kroki dla "Gram z zespołem", ale tryb jest ukryty. Trzeba zapamiętywać rodzaj akordów na tablecie (`PamiecKeyboardu`) i sprawdzić na keyboardzie, jak wyświetlacz pokazuje tempo.
- Czytanie na głos nie działało na tablecie w etapie 2; `src/mowa.ts` przerobione w etapie 3, wynik pokazuje "Sprawdź głos" w strefie rodzica.
- Testy keyboardu 1-7 wpisane w `docs/pss-f30.md`. Wszystkie potwierdzone.
- Kod: `src/main.ts` (przejścia między ekranami), `src/silnik.ts` (czas i skoki), `src/kroki.ts` (kroki ustawiania), `src/panel.ts` (rysunek keyboardu), `src/dane.ts` (pamięć tabletu), `src/walidator.ts`. `npm run check` uruchamia typy, testy, walidację i build.
- `INSTRUKCJA.md` zostaje tylko na komputerze (jest w `.gitignore`). Commity podpisuj adresem noreply GitHuba ustawionym w tym repozytorium.
- Numery klawiszy 1-37 obejmują czarne. W rozmowie z rodzicem podawaj też, który to biały klawisz od lewej, bo numery łatwo pomylić.
- Po każdym etapie zaktualizuj tę sekcję.

## Jak pracujemy
- Pisz po polsku i prosto: rozmówca nie jest programistą i nie zna się na muzyce. Teksty w aplikacji też po polsku.
- Jeden etap naraz. Po etapie ZATRZYMAJ SIĘ: co zrobione, krótka lista do sprawdzenia, czego nie dało się sprawdzić bez tabletu lub keyboardu, jaki model do następnego etapu. Czekaj na "dalej".
- Nie wiesz - zapytaj. Nie zgaduj, szczególnie nut.
- Nie dodawaj funkcji, o które nie proszono. Pomysły zapisuj w `docs/pomysly.md`.
- `docs/pss-f30.md` to jedyne źródło faktów o keyboardzie. Nie wymyślaj przycisków, numerów ani funkcji.

## Repozytorium jest publiczne
- Nigdy nie zapisuj: imienia dziecka, nazwiska, adresu e-mail, haseł, zdjęć, PDF-a Yamahy.
- Pliki `*.pdf` i `docs/zdjecia/` są w `.gitignore` i mają tam zostać.
- Przed utworzeniem repozytorium na GitHubie sprawdź to wszystko i podaj, na jakim koncie powstanie.

## Technologia
- TypeScript + Vite, jak najmniej bibliotek. Bez kont, reklam, śledzenia, zewnętrznych czcionek i skryptów. Postęp tylko na tablecie.
- Po pierwszym uruchomieniu działa w całości offline. Nowa wersja włącza się dopiero po ponownym uruchomieniu, nigdy w trakcie grania.
- Publikacja: GitHub Pages przez GitHub Actions; nie może się udać, gdy testy lub walidacja piosenek nie przechodzą.
- Czas odtwarzania licz z zegara AudioContext, nie z setInterval.
- Mowa: Web Speech API z polskim głosem; bez głosu aplikacja nadal działa.
- Ekran: poziomo, 16:10. Układ się skaluje; sprawdzaj szerokość 1280 i 960 px. Ekran grania bez przewijania.

## Zasady dla dziecka
- Może słabo czytać: każda instrukcja ma obrazek, najwyżej 6-8 słów i czytanie na głos.
- Jedna rzecz na ekranie. Przyciski min. 64 px, główne 96 px, duże odstępy.
- Spokojnie i jasno: bez animowanych ozdób, punktów karnych i komunikatów o błędach. Na koniec "Brawo!".
- Prawa ręka niebieski, lewa pomarańczowy, zawsze także numer palca lub kształt.
- Keyboard nie ma MIDI. Aplikacja NIE WIE, co dziecko gra, i nigdy nie udaje, że to ocenia.

## Kroki ustawiania keyboardu
- Generuje je jedna testowana funkcja z pola "keyboard" piosenki, trybu i tempa. Nigdy ręcznie.
- Pomijaj kroki, które nic nie zmieniają.
- Rodzaj akordów (Smart/Multi) i głośność NIE wracają po wyłączeniu - generator nie może zakładać ich stanu.

## Piosenki
- Jeden plik `songs/<id>.json`; dodanie pliku nie może wymagać zmian w kodzie. Format, walidator i kryteria poziomów: `PROMPT.md`.
- Klawisze 1-37 (13 = środkowe C, MIDI = numer + 47). Czas w ćwierćnutach. Nazwy dźwięków: C D E F G A H.
- Nie z pamięci: co najmniej jedno konkretne źródło nut (najlepiej dwa) w "zrodlaNut". Bez źródła nie dodawaj, tylko powiedz.
- Tylko melodie tradycyjne lub z domeny publicznej, własne opracowanie, bez tekstów piosenek.
- Nowa piosenka ma status "do-sprawdzenia" i nie widać jej na ekranie dziecka. Zatwierdza tylko rodzic.

## Etap jest gotowy, gdy
- Testy, typy, walidacja piosenek i build przechodzą.
- Widok sprawdzony przy 1280 i 960 px szerokości (16:10).
- Zmiany są w commicie z krótkim polskim opisem.
