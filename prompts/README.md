# How the themes were made

All 100 pictures came out of one chat with Astra 6.3 Medium. We wrote the prompts first with Claude, an AI assistant, sent them in two files, and then said "next" until every theme had a day and a night picture. No pictures went in as a reference, apart from the redos and the record sleeves below.

- [`01-45.md`](01-45.md) has the prompts for themes 1 to 45.
- [`46-100.md`](46-100.md) has the prompts for themes 46 to 100. 46 to 83 are based on Gryt's own app themes and use their colours.
- [`redos.md`](redos.md) covers the 19 themes where we replaced a picture after checking them all.

The prompts are as we sent them. We've left out the notes around them in the files, like how to name and save each picture.

## The chat

**First message**, with the prompts for 1 to 45 attached:

```
can we do all of this? and i just say next for each one?
```

**Second message**, with the prompts for 46 to 100 attached:

```
I wanta total of 100 themes, so here are more prompts for you to generrate. Same as before, I say next, you generate and zip. You can start zipping the 46-100 now, I already got the 1-45 downloaded
```

After that it was mostly "next". A few things went differently:

- 41 was made from the Confetti prompt, and the app calls it Balloons.
- 52 Owl library was made twice, because the model lost the first one partway through.
- 99 Record sleeves came out plain, so we asked for a redo and showed the model a picture of what we meant. The redo copied our picture, so we threw it away and kept the first version.
- ChatGPT passes each prompt on to the image model in its own words. When it checked the pictures afterwards, it found it had added things to some prompts, like wider framing.

Then we asked it to compare every picture with its prompt, and made 25 themes again. [`redos.md`](redos.md) has the details.

## Who did what

We wrote the prompts with Claude's help and picked which pictures to keep. The model painted every picture. We didn't edit any of them. We only turned them into WebP at two sizes, and chose each theme's bubble and background colours in `themes.json` to go with its picture.
