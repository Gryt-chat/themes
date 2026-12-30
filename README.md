# Gryt themes

The painted chat themes in [Gryt](https://gryt.chat). The apps carry the previews and fetch a full picture the first time somebody sees it.

- `themes.json` has each theme's name and colours.
- `pictures/<id>-light.webp` and `pictures/<id>-dark.webp` are the full pictures, 2560 px square.
- `previews/` has the same names at 400 px.
- `withdrawn.json` lists the sha256 of pictures the apps and servers should delete.

## Add a theme

`./prepare.sh <folder>` makes the four files from two PNGs (it needs ImageMagick). Add them and an entry in `themes.json`. An id is never reused or renamed, because chats store it. Then run the **Release themes** workflow. It names every file by its sha256, uploads the new ones to a release of their own, and signs a new `index.json`.

To replace a picture, change the file. To withdraw one, remove its theme and add the old sha256 to `withdrawn.json`.

## Languages

`languages.json` lists the languages people can pick in the app. The texts are in [`crates/gryt-core/lang`](https://github.com/Gryt-chat/grytrs/tree/main/crates/gryt-core/lang) in the app's repository, where anybody can send a correction. Add a language here once it's nearly complete.

Run **Release themes** after a correction or a new app version. Apps look for a new index once a day and update the language by themselves. A pack keeps the lines older versions of the app still use.

## Build here

```sh
git add pictures previews
THEMES_KEY="$(cat path/to/key.pem)" LANG_DIR=../grytrs/crates/gryt-core/lang node build.mjs
```

The files land in `dist/`. `node keygen.mjs <folder>` makes a new pair of keys, whose public halves go in the app.

## Licence

See [LICENSE.md](LICENSE.md).
