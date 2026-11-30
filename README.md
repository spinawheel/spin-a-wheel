# Spin a wheel: simple open-source wheel spinner

A small wheel spinner in plain HTML, CSS and JavaScript. No framework, no build step, no account.

**[Try it live](https://spinawheel.github.io/spin-a-wheel/)** · Full website: **[spinawheel.org](https://spinawheel.org/)**

## Features

- One entry per line, up to 200 entries
- Fair draw from the browser's secure random generator
- Remove the winner and keep a list of results
- Share a wheel with a link
- Embed it on your own page with an iframe
- Full screen mode
- Installable, and works offline after the first visit
- Your list stays in your browser

## How the draw works

The winner is picked **before** the animation, with `crypto.getRandomValues` and rejection sampling:

```js
function randomIndex(n) {
  var limit = 4294967296 - (4294967296 % n);
  var x = random32();
  while (x >= limit) x = random32(); // reject values that would favour low numbers
  return x % n;
}
```

The wheel then stops at a random place inside the winning slice. Every line has the same chance. A name written on two lines gets two chances.

## Embed

```html
<iframe src="https://spinawheel.github.io/spin-a-wheel/?embed=1#names=Red%0AGreen%0ABlue"
  title="Wheel spinner" width="100%" height="720" style="border:0"
  allow="fullscreen; clipboard-write"></iframe>
```

Put your entries after `#names=`, separated by `%0A`.

## Run it yourself

Download the files and open `index.html`, or serve the folder:

```sh
python3 -m http.server 8000
```

Run the tests (Node 19 or newer):

```sh
node test.js
```

## Need more?

[spinawheel.org](https://spinawheel.org/) keeps a separate list for every class or event, imports Excel and CSV files and includes tools such as the [random name picker](https://spinawheel.org/random-name-picker-q3/) and the [random team generator](https://spinawheel.org/random-team-generator-q20/).

## License

[MIT](LICENSE). Made by the Spin a wheel team (Delectech JSC). Contact: business@spinawheel.org
