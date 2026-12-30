# Prompts das motos e quadriciclos

Página com os prompts para gerar as fotos dos próximos 13 veículos do jogo Terra Solta: as cinco motos em espera e oito quadriciclos.

Para cada veículo há:

- um prompt principal, que pede uma folha com 12 ângulos do mesmo veículo;
- um prompt para cada ângulo, para sair em alta resolução, usando a folha como referência;
- um prompt com seis detalhes de perto.

Os prompts saem em português ou inglês, e a cor de cada veículo pode ser trocada na página.

## Arquivos

- `index.html`: a página inteira. Os veículos ficam na lista `VEICULOS` e os ângulos em `ANGULOS`.
- `angulos-moto.webp` e `angulos-quadriciclo.webp`: as miniaturas, 12 fotos em 4 colunas e 3 linhas, na mesma ordem de `ANGULOS`. São modelos 3D genéricos, só para mostrar a posição da câmera.
- `fontes/`: letras Barlow e Barlow Condensed (OFL), com as licenças.

## Abrir no computador

```
npx serve prompts-veiculos
```
