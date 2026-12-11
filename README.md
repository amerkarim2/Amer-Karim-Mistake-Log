# Amer Karim - Mistake Log

A log of the questions you got wrong, so the same mistake does not come back in the exam: each entry keeps
the topic, the question, the right answer and what you actually wrote, you mark it understood when you
have fixed it, and the page shows which topics still have the most open mistakes.

The counting, the weak-topic ranking, the CSV writer and the CSV reader all come from `lib.js`, the same
file the test suite runs, so the page and the tests cannot drift apart.

## What it does

- **Add a mistake** with its topic, the question, the right answer and what you wrote.
- **Mark it understood** when you have fixed it, and the entry stays in the log struck through so you can
  still see it.
- **Weak topics**: every topic ranked by how many of its mistakes are still open, with the totals, and a
  line for the whole log (closed, open, and the closing rate).
- **CSV out and in**, with commas and quotes inside a field handled, so the log can be kept in a file or
  moved between devices.
- **Saved in the browser** on your own device.
- Refusals: a missing topic, question or right answer, an index that does not exist, an empty file and a
  CSV line without the three required fields all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the entries, the counting, the weak topics and the CSV reader and writer, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/mistakes.test.mjs` - the suite.

## License

MIT, Amer Karim.