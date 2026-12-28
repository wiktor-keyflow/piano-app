# Jak dodać piosenkę

Nie musisz znać nut. Potrzebujesz tylko strony albo pliku z nutami.

## 1. Sprawdź, czy wolno
Aplikacja jest publiczna, więc nadają się tylko melodie tradycyjne albo takie, których twórcy (także kompozytor) zmarli ponad 70 lat temu. Piosenki z bajek, filmów i radia odpadają.

## 2. Znajdź nuty
Wystarczy jedno z tych:
- **strona internetowa** z nutami (najlepiej dwie różne, żeby porównać),
- **plik MIDI** (`.mid`),
- **plik MusicXML** (`.musicxml` lub `.xml`). Plik `.mxl` otwórz w programie nutowym, np. MuseScore, i zapisz jako `.musicxml`.

Plik zapisz w folderze `C:\Projekty\piano-app\szkice`. Ten folder zostaje tylko na Twoim komputerze. Jeśli go nie ma, utwórz go.

## 3. Wklej polecenie w Claude Code
Otwórz Claude Code w folderze `C:\Projekty\piano-app`, uzupełnij miejsca w nawiasach i wklej:

```
Dodaj piosenkę "[TYTUŁ]" na poziomie [1-5].
Nuty: [adres strony albo nazwa pliku w folderze szkice].
Przeczytaj docs/jak-dodac-piosenke.md, docs/pss-f30.md i rozdział o piosenkach w PROMPT.md.
Sprawdź prawa do melodii. Jeśli mam plik MIDI lub MusicXML, zacznij od npm run import-nut.
Porównaj nuty z drugim źródłem i napisz mi o różnicach. Nie zgaduj nut.
Popraw palce, a od poziomu 3 dodaj lewą rękę i podkład.
Status ma być "do-sprawdzenia". Uruchom npm run check, pokaż mi, co uprościłeś, i opublikuj.
```

Poziomy: 1 bardzo łatwe, 2 łatwe (prawa ręka), 3 średnie (obie ręce), 4 trudne, 5 bardzo trudne.

## 4. Odsłuchaj i zatwierdź
1. Na tablecie włącz internet, otwórz aplikację, odczekaj 10 sekund, zamknij ją i otwórz ponownie.
2. Przytrzymaj „Rodzic” przez 3 sekundy.
3. Przy nowej piosence naciśnij „Odsłuchaj”.
4. Naciśnij „Zatwierdź”. Jeśli coś brzmi źle, wpisz uwagę i przekaż ją Claude Code.

Dopóki nie zatwierdzisz piosenki, dziecko jej nie zobaczy.

## Dla Claude Code: import
```
npm run import-nut -- szkice/plik.mid --id moja-piosenka --tytul "Moja piosenka" --zrodlo "https://..."
```
- Powstaje `szkice/moja-piosenka.json`: sama melodia (najwyższy głos), przesunięta na klawisze 13-37 tak, by było jak najmniej czarnych.
- `--sciezka 2` wybiera inną ścieżkę, `--przesun 0` wymusza przesunięcie w półtonach, `--przedtakt 1` podaje przedtakt (MIDI go nie zapisuje).
- `--takty 9-24` bierze tylko te takty (liczone od 1, bez przedtaktu), np. jedną zwrotkę bez wstępu.
- Skrypt ostrzega o powtórkach i zmianach metrum: trzeba je opracować ręcznie.
- Palce są tylko na próbę. Popraw je, uzupełnij `zrodlo`, `zrodlaNut`, `kategoria`, `obrazek` i `poziom`, potem przenieś plik do `songs/`.
- Inna wersja tej samej piosenki to osobny plik z tym samym polem `grupa`.
