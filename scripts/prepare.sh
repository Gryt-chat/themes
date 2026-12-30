#!/bin/sh
# Turns finished pictures into pictures/ and previews/. Usage: ./scripts/prepare.sh <folder with id-light.png and id-dark.png>
set -eu
cd "$(dirname "$0")/.."
for f in "$1"/*-light.png "$1"/*-dark.png; do
  name="$(basename "$f" .png).webp"
  magick "$f" -strip -resize 2560x2560 -quality 92 -define webp:method=6 "pictures/$name"
  magick "$f" -strip -resize 400x400 -quality 92 -define webp:method=6 "previews/$name"
done
