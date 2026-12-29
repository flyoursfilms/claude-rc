# Mapa de Teixeira de Freitas

Scripts que geram `jogo-mundo-aberto/teixeira-dados.js`, o mapa real usado no Rota Livre. Precisa de Python 3 com `pyarrow`, `shapely`, `numpy` e `pillow`.

```bash
./baixar.sh
```

```bash
cd dados && python3 -I ../1-ruas-e-relevo.py && python3 -I ../2-casas.py && python3 -I ../3-cidade.py
```

Para outra cidade, troque o recorte em `overture.py`, os quadros de relevo em `baixar.sh`, o centro (`LON`, `LAT`, `OX`, `OZ`) nos três passos e, no passo 3, os pontos das corridas (`RT`) e os marcos.

## Origem dos dados

- Ruas, praças, água, matas e construções: [Overture Maps](https://overturemaps.org/), versão 2026-12-16.0. Inclui dados de colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (licença ODbL), Microsoft e Google Open Buildings.
- Relevo: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, a partir do SRTM).

O arquivo gerado é uma base derivada do OpenStreetMap: se for distribuído, continua sob a ODbL e precisa manter o crédito, que aparece na tela do mapa do jogo.
