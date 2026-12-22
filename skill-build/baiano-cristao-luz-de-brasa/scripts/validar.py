#!/usr/bin/env python3
"""Valida um vídeo contra o estilo "Luz de brasa" aprovado.
uso: validar.py video.mp4 [--projeto pasta] [--capa capa.png] [--folha folha.jpg]
✅ passou   ⚠️ olhe com atenção   ❌ fora do padrão (a saída termina com código 1)
Com --projeto confere também as legendas (até 3 palavras), as referências e o ritmo das cenas."""
import argparse, json, re, subprocess as sp, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--projeto'); ap.add_argument('--capa'); ap.add_argument('--folha'); a = ap.parse_args(); R = []
def nota(nivel, item, det=''): R.append(nivel); print({0: '✅', 1: '⚠️ ', 2: '❌'}[nivel], item + (f': {det}' if det else ''))
def ok(c, item, det='', ruim=2): nota(0 if c else ruim, item, det)
def run(*c): return sp.run(c, capture_output=True, text=True)
def abre(*c): return sp.Popen(c, stdout=sp.PIPE, stderr=sp.PIPE)
# as medições demoradas rodam ao mesmo tempo; som e erros saem da mesma leitura do arquivo
w, h, f = 108, 192, 10; p_img = abre('ffmpeg', '-v', 'error', '-i', a.video, '-an', '-vf', f'fps={f},scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')
p_som = abre('ffmpeg', '-hide_banner', '-nostats', '-i', a.video, '-vn', '-af', 'ebur128=peak=true,silencedetect=noise=-42dB:d=1.2', '-f', 'null', '-'); p_info = abre('node', a.projeto + '/render.mjs', 'info') if a.projeto else None
raw, err_img = p_img.communicate(); err_som = p_som.communicate()[1].decode()

print('— Arquivo'); J = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', a.video).stdout); v = next(s for s in J['streams'] if s['codec_type'] == 'video'); au = next((s for s in J['streams'] if s['codec_type'] == 'audio'), None); D = float(J['format']['duration'])
ok((v['width'], v['height']) == (1080, 1920), 'Vertical 1080×1920', f"{v['width']}×{v['height']}"); ok(v['r_frame_rate'] == '30/1', '30 quadros por segundo', v['r_frame_rate']); ok(v['codec_name'] == 'h264' and v['pix_fmt'] == 'yuv420p', 'Formato aceito pelo Instagram', f"{v['codec_name']} {v['pix_fmt']}"); ok(bool(au), 'Tem áudio'); ok(D <= 90, 'Até 90 s', f'{D:.1f} s', 1)
e = err_img.decode().strip(); ok(not e and abs(len(raw) / (w * h * 3) / f - D) < .3, 'Abre do começo ao fim sem erro', e[:120])

if au:
    print('— Som'); s = err_som; I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', s)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', s)[-1])
    ok(abs(I + 14) <= 1, 'Volume de rede social (−14 LUFS)', f'{I:.1f}'); ok(P <= -0.9, 'Sem estourar', f'pico {P:.1f} dB'); sil = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', s) if float(x) < D - 2]; ok(not sil, 'Sem buraco de silêncio', ', '.join(f'{x:.1f}s' for x in sil))

print('— Imagem'); F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32); Y = F @ np.array([.299, .587, .114], np.float32); n = len(F)
r, g, b = F[..., 0], F[..., 1], F[..., 2]; lime = (g > 165) & (g - b > 110) & (r > g * .62) & (r < g * 1.02); m = Y.mean((1, 2))
pretos = [i / f for i in range(n) if Y[i].max() < 40]; ok(not pretos, 'Nenhum quadro preto', ', '.join(f'{x:.1f}s' for x in pretos[:6]))
ok(18 <= m.mean() <= 72, 'Clima escuro com luz quente', f'brilho médio {m.mean():.0f}/255 (padrão 18 a 72)'); claros = [i / f for i in range(n) if m[i] > 125]; ok(not claros, 'Nenhuma cena clara demais', ', '.join(f'{x:.1f}s' for x in claros[:6]), 1 if len(claros) < 8 else 2)
frio = ((b > r + 14) & (Y > 40)).mean(); ok(frio < .06, 'Paleta oliva e brasa', f'{frio * 100:.1f}% de azul (máx. 6%)'); quente = ((r > b + 45) & (r > g) & (Y > 45)).mean(); ok(quente > .06, 'Laranja da brasa presente', f'{quente * 100:.0f}% da imagem (mín. 6%)')
est = ((F.min(-1) > 246).mean((1, 2))); ruins = [i / f for i in range(n) if est[i] > .06]; ok(len(ruins) < 4, 'Luz sem estourar em branco', ', '.join(f'{x:.1f}s' for x in ruins[:6]), 1)
area = Y[:, int(h * .24):int(h * .9)]; dif = np.array([np.abs(area[i + f] - area[i]).mean() for i in range(n - f)]); par = [i / f for i in range(0, len(dif), f) if dif[i] < 1.0 and i / f < D - 2.6]; ok(not par, 'Algo diferente a cada segundo', 'parado em ' + ', '.join(f'{x:.0f}s' for x in par[:8]) if par else f'mudança média {dif.mean():.1f}', 1 if len(par) <= 3 else 2)
leg = slice(int(h * .11), int(h * .32)); txt0 = ((Y[0, leg] > 150)).sum(); ok(txt0 > 25, 'Gancho já escrito no primeiro quadro (serve de miniatura)', f'{txt0} pontos de texto'); fim = F[max(0, n - int(1.0 * f)):]; L = lime[max(0, n - int(1.0 * f)):, int(h * .38):int(h * .5)].sum((1, 2)).max(); ok(L > 60, 'Fecha com a marca O BAIANO CRISTÃO™')

if a.projeto:
    print('— Legendas e ritmo'); so, se = p_info.communicate()
    if p_info.returncode: nota(2, 'Projeto abre', se.decode()[-300:])
    else:
        K = json.loads(so.decode().strip().splitlines()[-1]); B, FA, CE = K['blocos'], K['falas'], K['cenas']; pal = json.load(open(a.projeto + '/palavras.json', encoding='utf8'))
        ok(max(q['n'] for q in B) <= 3, 'No máximo 3 palavras por vez', f"{len(B)} blocos, o maior com {max(q['n'] for q in B)}"); ok(sum(q['n'] for q in B) == len(pal), 'Todas as palavras da narração estão na legenda', f"{sum(q['n'] for q in B)} de {len(pal)}")
        T = [q['t0'] for q in B] + [K['fim']]; ok(all(p < q for p, q in zip(T, T[1:])), 'Legenda na ordem do áudio'); rap = [q['texto'] for q, p, z in zip(B, T, T[1:]) if z - p < .28]; ok(not rap, 'Dá tempo de ler cada bloco', '; '.join(rap[:5]), 1)
        sem = [q['texto'] for q in FA if not q['destaques']]; ok(len(sem) <= len(FA) * .45, 'Palavras-chave em destaque', f'{len(FA) - len(sem)} de {len(FA)} frases', 1); mui = [q['texto'] for q in FA if q['destaques'] > 3]; ok(not mui, 'Destaque sem exagero', '; '.join(mui[:3]), 1)
        aspas = [q['texto'] for i, q in enumerate(FA) if '”' in q['texto'] and not q.get('ref') and not (i and FA[i - 1].get('ref'))]; ok(not aspas, 'Citação bíblica com referência', '; '.join(aspas[:3]), 1)
        ruimr = [q.get('ref') for q in FA if q.get('ref') and not re.match(r'^(\d )?[A-ZÀ-Ú][\wÀ-ú.]+ \d+:\d+([-,]\d+)*$', q.get('ref'))]; ok(not ruimr, 'Referências no formato Livro 1:1', '; '.join(ruimr), 1)
        C = CE + [D]; lon = [(p, q - p) for p, q in zip(C, C[1:]) if q - p > 10]; ok(D / len(CE) <= 7, 'Troca de cena com frequência', f'{len(CE)} cenas, uma a cada {D / len(CE):.1f} s'); ok(not lon, 'Nenhuma cena longa demais', ', '.join(f'{p:.1f}s dura {d:.0f}s' for p, d in lon), 1); ok(1.8 <= D - K['fim'] <= 5, 'Tempo para ler a marca no fim', f"{D - K['fim']:.1f} s", 1)

if a.capa:
    print('— Capa'); q = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-of', 'json', a.capa).stdout)['streams'][0]; ok((q['width'], q['height']) == (1080, 1920), 'Capa 1080×1920', f"{q['width']}×{q['height']}")
    c = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', a.capa, '-vf', 'scale=108:192:flags=area', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout, np.uint8).reshape(192, 108, 3).astype(float); lm = (c[..., 1] > 165) & (c[..., 1] - c[..., 2] > 110) & (c[..., 0] < c[..., 1] * 1.02); ys, xs = np.where(lm[:90]); ok(len(ys) > 40, 'Palavra forte em verde-limão'); ok(len(ys) > 0 and ys.min() > 24 and xs.min() > 5 and xs.max() < 102, 'Título inteiro no corte 3:4 do perfil')

if a.folha:
    N = 40; sp.run(['ffmpeg', '-v', 'error', '-y', '-i', a.video, '-vf', f'fps={N / D:.5f},scale=216:384,tile=10x4', '-frames:v', '1', '-q:v', '3', a.folha]); print(f'\nFolha de quadros: {a.folha}')
print('\nO que só o olho confere (abra a folha e amplie o que tiver dúvida):\n  • Deus aparece só como luz do alto, nunca como figura\n  • nada importante atrás da legenda (faixa de cima) nem embaixo dos botões (últimos 20%)\n  • pessoas sem braço, perna ou objeto fora do lugar; ninguém cortado sem querer\n  • a imagem mostra o que a frase diz, na hora em que ela é dita\n  • versículos conferidos palavra por palavra na Bíblia')
ru, at = R.count(2), R.count(1); print(f"\n{'REPROVADO' if ru else 'APROVADO'}: {R.count(0)} ✅  {at} ⚠️  {ru} ❌"); sys.exit(1 if ru else 0)
