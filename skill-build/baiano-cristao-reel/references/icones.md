# Catálogo de ilustrações (`icon: "Nome"` em content.ts)

Cada ilustração se desenha na tela e continua se mexendo (nunca fica parada). Escolha a que **exemplifica** o que
a frase diz; evite repetir a mesma em frases vizinhas. Veja todas de uma vez com a composição de depuração:
`npx remotion still IconSheet --frame=22 out/sheet.png` (e `--frame=48`).

| Nome | O que mostra | Combina com |
|---|---|---|
| Storm | nuvem com raio e chuva | mal, tempestade, problema, ira |
| Stamp | carimbo "REPROVADO" batendo | reprovado, não presta, julgamento |
| Bubble | balão de fala digitando | palavra, dizer, conversa, nome/termo |
| Apple | maçã mordida | pecado, queda, tentação |
| Feather | pena balançando | leve, fraco, superficial |
| OpenBook | livro aberto com páginas | Bíblia, Palavra, ensino |
| Magnifier | lupa sobre uma pessoa | examinar, olhar de perto, o pecador |
| DripHeart | coração escuro pingando | coração mau, dor, corrupção |
| Target | mira sobre uma pessoa | "você", acusação, foco |
| Empty | círculo cortado/vazio | nada, ausência, impossível |
| Padlock | cadeado fechando | preso, sem saída, impossibilidade |
| SelfLoop | seta circulando a pessoa | por si mesmo, esforço próprio |
| Stairs | escada com bola rolando de volta | tentar e não conseguir, melhorar |
| OneStar | estrela única | único, o melhor, só um |
| Sunrise | sol nascendo | existe, começo, esperança |
| CrossRays | cruz com raios girando | Jesus, Deus, cruz, salvação |
| NoEntry | sinal de proibido sobre pessoa | não pode, impedido |
| Lonely | pessoa sozinha no holofote | sozinho, isolado |
| UTurn | seta curva até a cruz | voltar-se, arrependimento, retorno |
| Dumbbell | halter pesado caindo | peso, não aguentar, esforço |
| Halo | auréola que cai da cabeça | ser bom, santidade, perder a pose |
| Warning | triângulo de alerta piscando | pior, perigo, atenção |
| Blindfold | rosto vendado | iludido, cego, engano |
| Questions | interrogações subindo | dúvida, descrença, não entende |
| Megaphone | megafone com ondas | falando, anunciar, gritar |
| Chevrons | setas descendo em cascata | cada vez pior, aprofundar, descer |
| Church | igreja com cruz brilhando | religião, igreja, tradição |
| Verses | página com versos grifados | versículos, textos, citar |
| Shield | escudo com cruz brilhando | proteção, desculpa, defesa |
| Runner | pessoa correndo | fugir, escapar, pressa |
| Bulb | lâmpada acendendo | verdade, ideia, revelação |
| PointDown | seta apontando para a pessoa | "você", isso é pra você |
| Gavel | martelo de juiz batendo | condenado, sentença, juízo |
| ClosedBook | livro fechado com cruz | a Bíblia, autoridade |
| Glasses | óculos com brilho | clareza, ver, enxergar |
| Crowd | fila de pessoas que ficam marcadas | todos, humanidade, igreja inteira |
| FallingCrown | coroa que cai | destituído, perder a glória |
| Glory | sol radiante com cruz | glória, graça, luz de Deus |

## Precisa de uma ilustração que não existe? Crie.
1. Em `src/icons.tsx`, copie uma ilustração parecida e adapte. Contrato: `React.FC<{ f: number; c: string; a: string }>`
   (`f` = quadro local da frase, `c` = traço principal limão, `a` = acento laranja), viewBox 200×200.
2. Receita que funciona: desenhe com o helper `P` (contorno que se "escreve" com `prog(f, início, duração)`),
   depois **adicione um movimento contínuo** (rotação, pulso, queda em loop com `loop(f, período)`), para nunca ficar parada.
3. Evite depender de `fill` escuro: em cartões de impacto a ilustração é desenhada em oliva translúcida sobre laranja/limão.
   Para "recortes" use `<mask>`, não preenchimento de cor de fundo.
4. Registre no `ICON_MAP` (fim do arquivo) e confira na `IconSheet` em dois quadros (22 e 48).
5. Sem opção boa? Use uma neutra (Bubble, Target, Sunrise, Bulb, Megaphone) em vez de forçar uma metáfora ruim.
