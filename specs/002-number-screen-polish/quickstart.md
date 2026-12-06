# Quickstart: checking the what-if works

Markers are in [contracts/number-screen.md](contracts/number-screen.md).

## 1. Unit tests

```text
npx vitest run lib/forecast.test.ts lib/score.test.ts
```

Expected: all pass, including the table for the demo night (empty 72, HRV 32, breathing 53, resting heart rate 58).

## 2. See it

Start the app and open `/demo` at phone size.

1. The ring is the largest thing on screen and reads 72 with "Strained" under it.
2. Turn on "At my normal" on Overnight HRV. The number counts to 32, the ring shortens, and a line says it is arithmetic, not a promise. The headline still says 72.
3. Turn on Breathing rate as well. The number drops again.
4. Turn both off. The screen looks exactly as it did at the start.
5. Turn one on, then tap the number. The sheet opens. Close it. The switch is off and the number is 72.

## 3. Reduced motion

Turn on reduced motion in the system settings and repeat step 2. Expected: the number changes at once.

## 4. Keyboard

Tab to a switch and press Space. Expected: it toggles, and a screen reader says the new number once.

## 5. Order under the levers

Scroll down. Expected: levers, then "Ask the coach", then one block of small notes, then the footer.

## 6. The gate

```text
npm run evals
```

Expected: every blocking row passes, with accessibility and performance no lower than before.

## 7. On a real phone

After the deploy, Adam opens the live site on a phone and does step 2. Until then it stays out of the pitch.
