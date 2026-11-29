#!/usr/bin/env bash
# Downloads animated sprites from the community PokeAPI/sprites repo into ./sprites
# Pokémon art belongs to Nintendo / Game Freak / The Pokémon Company – personal use only.
cd "$(dirname "$0")" && mkdir -p sprites
B=https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown
for p in pikachu:25 charizard:6 greninja:658 lucario:448; do
  curl -fsSL "$B/${p#*:}.gif" -o "sprites/${p%%:*}.gif" && echo "✓ ${p%%:*}"
done
