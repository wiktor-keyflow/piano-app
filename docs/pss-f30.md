# Yamaha PSS-F30 - fakty o instrumencie

Źródło: PSS-F30 Owner's Manual (Yamaha), str. 6-17.
Zasada: to jest jedyne źródło wiedzy o keyboardzie dla aplikacji. Nie dopisuj przycisków, numerów ani funkcji z pamięci. Jeśli czegoś tu nie ma, sprawdź w docs/instrukcja-yamaha.pdf albo zapytaj rodzica.

## Klawiatura
- 37 małych klawiszy: 22 białe, 15 czarnych. Zakres w zapisie Yamahy: C2-C5.
- W projekcie identyfikatorem klawisza jest numer 1-37, liczony od lewej razem z czarnymi.
- MIDI (tylko do dźwięku w aplikacji) = numer + 47. Klawisz 13 = środkowe C = MIDI 60.
- Yamaha nazywa środkowe C "C3". W wielu programach to "C4". Przy imporcie MIDI licz po numerze MIDI, nigdy po nazwie.

| Oktawa | C | cis | D | dis | E | F | fis | G | gis | A | B(ais) | H |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| niska | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| środkowa | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 |
| wysoka | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 |

Klawisz 37 = najwyższe C. Nazwy polskie: H = angielskie B, B = angielskie Bb.

## Panel, od lewej do prawej
1. Nadruk z listą SONG / STYLE / VOICE (to nie są przyciski).
2. Okrągły włącznik; pod nim MASTER VOLUME (góra/dół); pod nim FUNCTION.
3. Kolumna małych przycisków, od góry: TEMPO/TAP, MUTE, PAUSE/AUTO FILL.
4. U góry dwa okrągłe przyciski: SONG/STYLE (z lewej) i VOICE (z prawej).
5. Pod nimi cyfry w dwóch rzędach: 1 2 3 4 5 [+] oraz 6 7 8 9 0 [-].
6. Pod cyframi, pod SONG/STYLE, okrągły START/STOP.
7. Po prawej wyświetlacz z 3 znakami; pod nim OCTAVE (lewo/prawo) i okrągły PIANO/DRUM KIT.

## Obsługa
- Włączenie: naciśnij włącznik. Wyłączenie: przytrzymaj około 1 sekundy.
- Brzmienie: VOICE, potem 3 cyfry (000-120). Np. 003 to 0, 0, 3.
- Podkład: SONG/STYLE, potem 3 cyfry (style 101-214, piosenki 001-030).
- Kropka na wyświetlaczu pokazuje, co widać: po pierwszej cyfrze numer piosenki/podkładu (`1.72`), po drugiej numer brzmienia (`04.0`). Tempo jest bez kropek (`080`) i widać je tylko przez chwilę, potem wraca numer podkładu (sprawdzone na keyboardzie).
- START/STOP włącza i wyłącza podkład lub piosenkę. Zatrzymanie wyłącza też Sync Start: numer przestaje migać (sprawdzone).
- TEMPO/TAP: pokazuje tempo; zmienia się je cyframi lub [+]/[-], gdy widać "tEP" albo wartość. Zakres 11-280. Cyfry trzeba wpisać szybko po naciśnięciu przycisku (sprawdzone). W stylach 6/8 liczba oznacza ćwierćnuty na minutę: styl 117 przy 060 daje około 7 mocnych uderzeń w 10 sekund (sprawdzone), czyli 40 na minutę.
- MUTE przy podkładzie: zostaje sam rytm. PAUSE/AUTO FILL przy podkładzie: przejście perkusyjne.
- OCTAVE przesuwa dźwięk o oktawę (zakres -1..+1).
- PIANO/DRUM KIT przełącza fortepian 001 i perkusję 090.
- Brzmienie 000 (OTS): keyboard sam dobiera brzmienie do podkładu.
- Wyjście z trybu podkładu: wybrać piosenkę (np. 001) i NIE naciskać START/STOP. Wtedy cała klawiatura znów gra brzmieniem.
- Głośność: 00-15, fabrycznie 13.

## Podkład (Style) i lewa ręka
- Samo START/STOP włącza tylko rytm. Reszta zespołu gra dopiero po naciśnięciu klawisza w strefie lewej ręki.
- Smart Chord (ustawienie fabryczne): strefa akordów to klawisze 1-12. Naciska się JEDEN klawisz (podstawę akordu). Melodia: klawisze 13-37.
- Multi: gra się pełne akordy; strefa akordów to klawisze 1-19. Melodia: klawisze 20-37.
- Smart Chord dobiera akord do ustawionej tonacji. Fabrycznie SP0 = C-dur / a-moll. FL1 = F-dur / d-moll, SP1 = G-dur / e-moll itd.
- Style z grupy PIANIST (207-214) nie mają perkusji ani przejść.

## Funkcje: PRZYTRZYMAJ przycisk FUNCTION i naciśnij klawisz
| Funkcja | Klawisze | Fabrycznie | Zakres |
|---|---|---|---|
| Sustain (wybrzmiewanie) | 1 = wł./wył. | wył. (SoF) | Son / SoF |
| Transpozycja | 3 = -1, 5 = +1, 4 = reset | 00 | -12..12 |
| Strojenie | 6 = -0,2, 8 = +0,2, 7 = reset | 440,0 | 427-453 |
| Metronom | 9 = wł./wył. | wył. | on / oFF |
| Takt metronomu | 10 = -1, 12 = +1, 11 = reset | wg podkładu | 0-16 |
| Głośność podkładu i metronomu | 13 = -1, 15 = +1, 14 = reset | 12 | 00-15 |
| Sync Start (podkład rusza z pierwszym klawiszem) | 17 = wł./wył. | wył. | numer miga = wł. |
| Rodzaj akordów | 18 = Smart Chord / Multi | Smr | Smr / mLt |
| Tonacja Smart Chord | 20 = bemol, 22 = krzyżyk, 21 = reset | SP0 | FL7..SP7 |
| Rodzaj baterii | 24 | AL | AL / n |
| Autowyłączanie | 25 | 30 min | oFF/5/10/15/30/60/120 |
| Limit głośności | 27 = -1, 29 = +1, 28 = reset | 15 | 01-15 |

## Co pamięta po wyłączeniu
Pamięta: głośność, limit głośności, strojenie, rodzaj akordów, autowyłączanie, rodzaj baterii.
Brzmienie, podkład, tempo i oktawa wracają do początkowych (potwierdzone testem 1). Transpozycja i tonacja też powinny, ale tego nie sprawdzono, a instrukcja nie mówi tego wprost.
Reset fabryczny: przytrzymaj klawisz 37 i włącz keyboard ("CLr").

## Połączenia
- Gniazdo USB służy TYLKO do zasilania. Nie ma MIDI. Aplikacja nie może przez kabel wiedzieć, co dziecko gra, ani sterować keyboardem.
- Jest wyjście słuchawkowe.

## Wybrane brzmienia (Voice)
001 Grand Piano, 002 Bright Piano, 005 Electric Piano 1, 011 Pipe Organ, 013 Accordion, 015 Harmonica, 016 Nylon Guitar, 031 Strings 1, 035 Violin, 039 Orchestral Harp, 040 Flute, 042 Recorder, 044 Clarinet, 056 Vibraphone, 057 Marimba, 058 Celesta, 066 Crystal, 068 Pan Flute

## Wybrane podkłady (Style)
- Na 3: 153 VienneseWaltz, 154 EnglishWaltz, 170 ChristmasWaltz, 172 Waltz, 173 SwingWaltz, 176 Musette
- Na 2 lub 4: 116 PianoBallad, 120 PopBallad, 121 16BeatBallad, 164 March, 166 PolkaPop, 169 ChristmasSwing
- Kołysane 6/8: 117 6/8ModernEP, 118 6/8SlowRock, 165 6/8March
Pełne listy: instrukcja, str. 12-15.

## Testy na prawdziwym keyboardzie (robi rodzic, wynik wpisuje Claude Code)
1. Ustaw brzmienie 040, podkład 172, tempo 80 i OCTAVE w prawo. Wyłącz i włącz. Czy wszystko wróciło do początku? Wynik: TAK, wszystko wróciło do początku.
2. Co pokazuje wyświetlacz zaraz po włączeniu i czy cała klawiatura gra fortepianem? Wynik: wyświetlacz pokazuje "00.1" (001 z kropką), klawiatura gra fortepianem.
3. Wybierz podkład 172, POTEM brzmienie 040. Czy START/STOP nadal włącza podkład, a klawisze 13-37 grają fletem? Wynik: TAK, START/STOP nadal włącza podkład. Brzmienie zmienia się z fortepianu na dęte (grupa WOODWIND 040-045, w tym flet).
4. Naciśnij TEMPO/TAP i wpisz 0, 8, 0. Czy tempo to 80? Czy wystarczy 8, 0? Wynik: TAK, 0, 8, 0 działa. Wystarczy też samo 8, 0.
5. Podkład 172, przytrzymaj FUNCTION i naciśnij klawisz 17. Czy numer miga i podkład rusza po naciśnięciu klawisza 1? Wynik: TAK, numer miga i podkład rusza po naciśnięciu klawisza 1.
6. Przy podkładzie sprawdź, czy klawisz 12 gra akord, a klawisz 13 zwykły dźwięk. Wynik: TAK, klawisz 12 dołącza resztę zespołu, klawisz 13 gra zwykły dźwięk.
7. Czy da się swobodnie przytrzymać FUNCTION i jednocześnie sięgnąć klawisza 17 małą ręką? Wynik: TAK, bez problemu (sprawdzone prawdopodobnie na klawiszu nr 29, nie 17).
