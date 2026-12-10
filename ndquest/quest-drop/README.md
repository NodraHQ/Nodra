# Quest Drop

Ativação de evento em HTML, CSS e JavaScript puro (sem build, sem frameworks).

## Estrutura do projeto

- `index.html`, `style.css` e `script.js` contêm a tela e a lógica do jogo.
- `i18n/translations.js` contém os textos em português e inglês.
- `questions/` contém os pacotes estáticos, como `crypto-basics.js`, e o manifesto.
- `branding/` contém os temas estáticos, o manifesto e `theme-schema.js`.
- `assets/` contém logos e arquivos auxiliares de interface e integração com Supabase.

O host também pode importar perguntas personalizadas na configuração. Contas VIP podem salvar um pacote para usar novamente. Os temas remotos aplicáveis ao Quest Drop são carregados pelo Supabase junto com os temas estáticos disponíveis.

## Convenção de nomes (importante)

**O pacote de perguntas e o tema de marca de um mesmo parceiro devem
usar sempre o mesmo slug**, para nunca ficar em dúvida sobre qual
arquivo pertence a qual empresa:

```
questions/<slug>.js         →  ex.: questions/evervalue.js
branding/<slug>/<slug>.js   →  ex.: branding/evervalue/evervalue.js
```

Use o nome completo do parceiro como slug (evite abreviações como
"eva" — com várias empresas cadastradas, nomes genéricos ou
abreviados dificultam saber de cabeça o que é o que). O campo `name`
dentro de cada arquivo pode ter a formatação "bonita" que quiser
(ex.: `"EverValue"`); o slug é só o nome do arquivo/pasta no disco.

## Como adicionar um novo pacote de perguntas

1. Duplique `questions/crypto-basics.js` e renomeie usando o slug do parceiro
   (ex.: `questions/pagfinance.js`).
2. Preencha `name` em PT e EN e os arrays `questions.easy`, `questions.medium` e `questions.hard` seguindo o exemplo. Cada pergunta tem enunciado e quatro alternativas nos dois idiomas, e o índice `correct` começa em zero.
3. Abra `questions/questions-manifest.js` e:
   - importe o novo arquivo no topo;
   - adicione-o ao array `questionPacks`.
4. O pacote aparece automaticamente no seletor "Pacote de perguntas" da
   tela de configuração.

## Como adicionar um novo tema de marca

1. Duplique a pasta `branding/default/` e renomeie a pasta **e o arquivo
   dentro dela** usando o mesmo slug do pacote de perguntas do parceiro
   (ex.: `branding/pagfinance/pagfinance.js`).
2. Nesse arquivo, ajuste `name`, as `colors` (`primary`, `primaryLight`,
   `background`) e confira os demais campos em `branding/theme-schema.js`. Para exibir slogan, preencha `slogan.pt` e `slogan.en`; para omiti-lo, use `null`.
3. Se o parceiro tiver logo, salve o arquivo em `assets/logos/` (ex.:
   `assets/logos/pagfinance.png`) e aponte `logo` para esse caminho.
   Se a logo tiver partes claras que ficariam "apagadas" sobre o papel
   claro do envelope, defina também `logoBackground` (uma cor escura de
   fundo atrás da logo dentro do envelope).
4. Se quiser uma textura de fundo para o envelope, salve em
   `assets/textures/` e aponte `envelopeTexture` para esse caminho.
   Caso não queira, deixe `envelopeTexture: null`.
5. Abra `branding/branding-manifest.js` e:
   - importe o novo arquivo no topo;
   - adicione-o ao array `rawThemes` com o tema e seu `source`.
6. O tema aparece automaticamente no seletor "Tema da empresa" da tela
   de configuração.

## Modos de prêmio

A configuração aceita lista de prêmios com estoque por dificuldade ou valores numéricos. Para valores, o host pode distribuir um orçamento por pesos ou definir um valor fixo por dificuldade.

## Observação sobre módulos ES

O projeto usa `import`/`export` para carregar pacotes e temas
dinamicamente. Por isso, `index.html` precisa ser aberto por um servidor
local (ex.: `python3 -m http.server`) em vez de aberto diretamente como
arquivo (`file://`), pois navegadores bloqueiam módulos ES nesse modo.
