/* Luz, céu, chão, névoa e correção de cor de cada pista. Camadas: natural, pista, terra solta, mato, encosta. */
export const VISUAIS = {
  barro: {
    ceu: { azimute: 215, altura: 15, sol: 5, cor: [1, .76, .5], ceu: 1.15, ambiente: 2.1, rebate: [.2, .1, .05] },
    camadas: ['red_mud_stones', 'muddy_tracks', 'red_dirt_mud_01', 'rocky_terrain_02', 'excavated_soil_wall'], escala: [.3, .36, .42, .28, .2], tom: [[1.35, 1.7, 2.1], [2.6, 3.4, 4.4], [1.1, 1.1, 1.2], [1.35, 1.25, 1.6], [1.5, 1.25, 1.5]],
    nevoa: { cor: [.62, .47, .38], dens: .0024, piso: 0, alt: 22, g: .76, sol: 1.0 }, expo: 1.25, cor: { sat: 1.1, contraste: 1.07, sombra: [.001, .0005, .003], alta: [1.03, 1, .95] }, brilho: .11, montanhas: .85, verdeLonge: 1.1, mataLonge: .45, corMata: [.06, .075, .025],
    flora: [{ e: 'ipe', n: 46, margem: 6, tom: [1.05, .95, .8] }, { e: 'copada', n: 90, margem: 7, agrupa: .6, tom: [.9, 1, .7] }, { e: 'jatoba', n: 60, margem: 8, agrupa: .5, tom: [.85, .95, .7] }, { e: 'moita', n: 260, margem: 2.6, tom: [1, 1, .7] }, { e: 'arbusto', n: 130, margem: 4, tom: [.95, 1, .7] }], capim: { altura: .4, raiz: [.04, .055, .012], ponta: [.19, .24, .05], seca: [.42, .3, .11], qSeca: .45, dens: 1.1 }, pedras: { n: 160, k: .5, tom: [1.2, .8, .6] },
  },
  arena: {
    ceu: { azimute: 60, altura: 58, sol: 4.4, cor: [.95, .98, 1], ceu: .035, ambiente: 16, rebate: [.012, .009, .006], tetoIbl: 3 },
    camadas: ['dirt_aerial_03', 'farm_soil', 'brown_mud_dry', 'garage_floor', 'excavated_soil_wall'], escala: [.3, .4, .42, .3, .25], tom: [[.75, .75, .8], [2, 2.5, 3.2], [1.1, 1.05, 1.1], [.6, .6, .62], [1.3, 1.5, 2]],
    nevoa: { cor: [.05, .062, .08], dens: .0045, piso: 0, alt: 26, g: .6, sol: .55 }, expo: 1.1, cor: { sat: 1.08, contraste: 1.1, sombra: [-.004, .0, .012], alta: [.98, 1, 1.03] }, brilho: .16, montanhas: 0, verdeLonge: 0, noite: true,
  },
  dunas: {
    ceu: { azimute: 130, altura: 42, sol: 4.3, cor: [1, .95, .86], ceu: 1.25, ambiente: 1.7, rebate: [.34, .27, .17] },
    camadas: ['dense_sand', 'damp_sand', 'dirt_floor', 'sparse_grass', 'sand_01'], escala: [.24, .34, .36, .4, .22], tom: [[1.15, 1.1, 1], [1.25, 1.25, 1.35], [.78, .92, 1], [1.5, 1.9, 1.8], [.95, .93, .92]],
    nevoa: { cor: [.6, .7, .82], dens: .0013, piso: 0, alt: 30, g: .7, sol: .8 }, expo: .82, cor: { sat: 1.12, contraste: 1.05, sombra: [-.003, .003, .012], alta: [1.02, 1, .97] }, brilho: .1, montanhas: .12, verdeLonge: .5, mataLonge: .1, corMata: [.09, .12, .05],
    flora: [{ e: 'coqueiro', n: 120, margem: 5, agrupa: .3, seco: .35, agua: 5, tom: [1.25, .74, 1.05] }, { e: 'coqueiro', n: 34, margem: 5, tom: [1.35, .76, 1] }, { e: 'moita', n: 280, margem: 3, tom: [1.15, .86, .85] }, { e: 'arbusto', n: 120, margem: 4, agrupa: .3, tom: [1.05, .84, .8] }], capim: { altura: .5, raiz: [.12, .11, .05], ponta: [.34, .38, .16], seca: [.6, .48, .24], qSeca: .7, dens: 1.5 }, pedras: { n: 30, k: .5, tom: [1, .95, .85] },
  },
  mata: {
    ceu: { azimute: 300, altura: 48, sol: 1.5, cor: [.95, .98, 1], ceu: .75, ambiente: 1.7, rebate: [.05, .055, .035] },
    camadas: ['mud_forest', 'brown_mud_02', 'brown_mud_03', 'rocky_terrain_02', 'stony_dirt_path'], escala: [.38, .34, .3, .3, .36], tom: [[1.5, 1.4, 1.2], [1.6, 1.2, .85], [1.45, 1.1, .8], [.7, .8, .8], [1.2, 1.1, 1]], molhado: .72, chuva: 1, pingos: .55,
    nevoa: { cor: [.36, .41, .43], dens: .0075, piso: 0, alt: 24, g: .5, sol: .7 }, expo: 1.75, cor: { sat: 1.02, contraste: 1.08, sombra: [-.002, .004, .008], alta: [.98, 1.01, 1.02] }, brilho: .13, montanhas: .8, verdeLonge: 1.3, mataLonge: 1, corMata: [.025, .05, .02],
    flora: [{ e: 'gigante', n: 190, margem: 7, tom: [.6, .72, .5] }, { e: 'copada', n: 260, margem: 5, tom: [.62, .75, .5] }, { e: 'jatoba', n: 130, margem: 6, tom: [.6, .7, .5] }, { e: 'palmito', n: 230, margem: 3.4, tom: [.8, .68, .66] }, { e: 'arbusto', n: 420, margem: 2.2, tom: [.62, .8, .5] }, { e: 'moita', n: 380, margem: 1.8, tom: [.62, .8, .5] }], capim: { altura: .42, raiz: [.012, .022, .006], ponta: [.075, .13, .03], seca: [.13, .12, .05], qSeca: .15, dens: 1.2 }, pedras: { n: 140, k: .6, tom: [.55, .6, .5] },
  },
  pedreira: {
    ceu: { azimute: 20, altura: 33, sol: 5, cor: [1, .92, .8], ceu: 1.05, ambiente: 2.1, rebate: [.3, .2, .12] },
    camadas: ['dry_ground_rocks', 'gravelly_sand', 'brown_mud_dry', 'withered_grass', 'cliff_side'], escala: [.28, .36, .4, .3, .13], tom: [[.85, .82, .8], [.95, .92, .88], [1.15, 1, .9], [.7, .72, .62], [1.2, 1.15, 1.05]],
    nevoa: { cor: [.66, .6, .52], dens: .0022, piso: 0, alt: 34, g: .74, sol: .8 }, expo: .95, cor: { sat: 1.04, contraste: 1.09, sombra: [0, 0, .008], alta: [1.03, 1, .95] }, brilho: .1, montanhas: .75, verdeLonge: .35, mataLonge: .05, corMata: [.12, .11, .06],
    flora: [{ e: 'seca', n: 60, margem: 6, tom: [1, 1, 1] }, { e: 'moita', n: 210, margem: 2.6, tom: [1.25, 1.05, .6] }, { e: 'arbusto', n: 60, margem: 4, agrupa: .4, tom: [1.1, 1, .6] }, { e: 'copada', n: 26, margem: 12, agrupa: .6, tom: [1, 1, .65] }], capim: { altura: .26, raiz: [.12, .09, .04], ponta: [.42, .34, .16], seca: [.62, .47, .23], qSeca: .9, dens: 1 }, pedras: { n: 420, k: 1, tom: [1.05, 1, .92] },
  },
};
