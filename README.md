# MathCanvas

**Laboratório interativo de cálculo em português.** Digite uma função, gire a superfície e teste uma etapa da resolução por vez. O gráfico e o tutor usam a mesma expressão. Os cálculos acontecem no navegador.

![Editor de expressão, tutor de derivadas parciais e superfície ondulada](docs/surface.png)

| Explore a geometria | Investigue o volume |
| :---: | :---: |
| ![Rotação da superfície](docs/rotate.gif) | ![Corte progressivo perpendicular ao eixo x](docs/slice.gif) |
| Arraste para mudar o ponto de vista. | Mova o controle para revelar a seção transversal. |

## Executar

Use Node.js 24, npm e um navegador com WebGL 2 habilitado.

```bash
git clone https://github.com/allyxzs/mathcanvas.git
cd mathcanvas
npm ci
npm run dev
```

Abra a URL mostrada pelo Vite. Não há servidor de cálculo, cadastro ou chave de API. Para conferir a versão otimizada, rode os comandos abaixo na ordem indicada.

```bash
npm test
npm run build
npm run preview
```

O build verifica os tipos e gera os arquivos estáticos em `dist/`.

## Quatro experimentos

| Modo | Digite | Investigue |
| --- | --- | --- |
| Superfície | `1.6*sin(x)*cos(y)` | Mantenha y fixo e descubra a inclinação em x. Depois inverta os papéis. |
| Revolução | `sqrt(16-x^2)` | Gire o semicírculo em torno de x. Onde o disco tem maior área? |
| Série | `1/n^2` | Aumente o número de termos de 20 para 100 e compare as somas. |
| Limite | `2*x*y/(x^2+y^2)` | Aproxime-se de (0,0) por y = 0, y = x e y = −x. |

**Entrada.** Digite somente o lado direito da expressão. Use ponto decimal, `*` para multiplicação, `^` para potência e parênteses para agrupar. São aceitos `pi`, `e`, `sin`, `cos`, `tan`, `sqrt`, `abs`, `exp` e `log` natural. Ângulos em radianos. O editor restringe as variáveis conforme o modo. Cada edição reinicia o exercício.

**Navegação.** Abra **Exemplos** para carregar um dos oito modelos. Arraste para girar, role para ampliar ou use os controles à direita. Passe o ponteiro pela malha para ler coordenadas aproximadas. O ícone da casa restaura a câmera. Esc fecha a visualização expandida. **Exportar PNG** salva apenas a cena na orientação atual.

## Roteiro guiado pelo tutor

1. Em **Exemplos**, escolha **Esfera**. O raio é dado por $r(x)=\\sqrt{16-x^2}$.
2. Ative **Fatiar** e arraste o corte até x = 0. O disco laranja tem raio 4. Mova o corte até x = 3 e observe a mudança.
3. No tutor, escreva a área do disco em função de x. Uma forma equivalente é `pi*(16-x^2)`. A resposta aceita fica no histórico expansível.
4. Calcule $V=\\int_{-4}^{4}A(x)\\,dx$. Digite o resultado exato com `pi` ou arredonde para duas casas. O corte muda a visualização e preserva os limites do volume total.

![Corte no sólido de revolução com a etapa da área validada](docs/volume.png)

### O que significa uma resposta aceita?

- **Simbólica** — o tutor compara representações e tenta simplificar a diferença com Math.js. Confira separadamente restrições de domínio.
- **Por amostragem** — quando a simplificação é inconclusiva, o tutor pode aceitar coincidências em pelo menos seis pontos válidos entre 36 tentativas. A interface identifica essa situação. Funções diferentes podem coincidir nessa amostra.
- **Numérica** — somas e volumes usam tolerância absoluta de aproximadamente 0,005. O volume é estimado por 2.048 discos nos pontos médios do intervalo.
- **Limites** — o tutor valida substituições ao longo de três retas. No exemplo, os valores 0, 1 e −1 para x não nulo demonstram que o limite não existe. A concordância entre retas, sozinha, não demonstra existência.

## Arquitetura

| Arquivo | Responsabilidade |
| --- | --- |
| [main.ts](main.ts) | Estado do editor, exercícios, histórico, dicas e composição de fórmulas com KaTeX |
| [math.ts](math.ts) | Validação da árvore sintática, avaliação, derivação e comparação de respostas com Math.js |
| [graph.ts](graph.ts) | Malha paramétrica, câmera ortográfica, interseção do ponteiro, discos e exportação com Three.js |
| [style.css](style.css) | Layout responsivo e controles |
| [tests.mjs](tests.mjs) | Testes do parser, derivadas, caminhos e somas |

## Escopo da primeira versão

O domínio espacial é fixo em [−4, 4] por eixo independente. A malha usa 96 subdivisões por direção e descarta alturas não finitas ou superiores a 100 em módulo. Descontinuidades podem produzir ligações visuais entre amostras. A revolução usa o módulo do raio. Séries exibem de 3 a 200 somas parciais com índices distribuídos horizontalmente entre −4 e 4.

O tutor cobre roteiros específicos. Expressões válidas para o gráfico podem não admitir um roteiro. A versão atual não certifica provas gerais, convergência ou integrais simbólicas arbitrárias. Extensões previstas incluem intervalos editáveis, substituição trigonométrica guiada e um motor SymPy em Web Worker via Pyodide.
