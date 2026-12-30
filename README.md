> [!IMPORTANT]
> **These pictures are AI-generated.**
>
> They were made with Astra 6.3 Medium from prompts we wrote with Claude, and every picture came from the model. [`prompts/`](prompts/) has every prompt and the whole story of how they were made.
>
> We're working with an artist to replace every one of them with hand-drawn art. Using AI for now let the painted themes ship sooner, and we'll swap in the artist's pictures as they're finished.
>
> If you'd rather not use AI art, please stick to the plain themes.

# Gryt themes

The painted chat themes in [Gryt](https://gryt.chat). The apps carry the previews and fetch a full picture the first time somebody sees it.

- `themes.json` has each theme's name and colours.
- `pictures/<id>-light.webp` and `pictures/<id>-dark.webp` are the full pictures, 2560 px square.
- `previews/` has the same names at 400 px.
- `withdrawn.json` lists the sha256 of pictures the apps and servers should delete.
- `prompts/` has the prompt for every picture and how they were made.

## Add a theme

`./scripts/prepare.sh <folder>` makes the four files from two PNGs (it needs ImageMagick). Add them and an entry in `themes.json`. An id is never reused or renamed, because chats store it. Then run the **Release themes** workflow. It names every file by its sha256, uploads the new ones to a release of their own, and signs a new `index.json`.

To replace a picture, change the file. To withdraw one, remove its theme and add the old sha256 to `withdrawn.json`.

## Build here

```sh
git add pictures previews
THEMES_KEY="$(cat path/to/key.pem)" node scripts/build.mjs
```

The files land in `dist/`. `node scripts/keygen.mjs <folder>` makes a new pair of keys, whose public halves go in the app.

## Licence

See [LICENSE.md](LICENSE.md).
