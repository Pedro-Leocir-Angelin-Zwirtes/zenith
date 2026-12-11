# Clínica Zenith — site (landing page)

Página única em HTML, CSS e JavaScript puros, sem dependências. Abra o `index.html` no navegador.

```
index.html             estrutura e conteúdo (logo em SVG embutido no topo do arquivo)
assets/css/style.css   design system (cores, tipografia, componentes, responsivo)
assets/js/main.js      interações + CONFIG (WhatsApp, endereço, mapa)
assets/img/            foto da equipe e favicon
preview/               capturas de tela (pode apagar)
```

## Seções

Header fixo · Hero com foto da equipe · faixa de tratamentos · A Clínica (definição de
"zênite" + valores) · Tratamentos com abas Saúde / Estética · Diferenciais (bento) ·
Jornada do paciente (montanha animada até o topo) · Depoimentos (carrossel) · Dúvidas
frequentes · chamada final · Contato com formulário que abre o WhatsApp · Rodapé.

## Antes de publicar: substituir os dados de exemplo

| O quê | Onde |
|---|---|
| Número do WhatsApp (todos os botões e o formulário) | `assets/js/main.js` → `CONFIG.whatsapp` |
| Telefone exibido `(00) 90000-0000` | `index.html` → contato e rodapé |
| Endereço `Rua Exemplo, 000 — Centro / Cidade · UF` | `index.html` → contato e rodapé |
| Botão "Como chegar" | `assets/js/main.js` → `CONFIG.address` (endereço completo) |
| Mapa real no lugar da ilustração | `assets/js/main.js` → `CONFIG.embedMap = true` |
| Horário de atendimento | `index.html` → seção `#contato` |
| Responsável técnico e CRO | `index.html` → rodapé (`Dr(a). Nome Sobrenome · CRO/UF 00000`) |
| Depoimentos (textos e nomes de exemplo) | `index.html` → seção `#depoimentos` |
| Lista de tratamentos e textos da clínica | `index.html` → `#tratamentos` e `#clinica` |

Os depoimentos atuais são **fictícios**: troque por avaliações reais, com autorização dos
pacientes, ou remova a seção. Siga as normas do CFO para publicidade odontológica.

## Imagens

- `equipe-zenith.jpg` foi recortada da captura do Instagram e limpa (ícones sobrepostos
  removidos). Para a versão final, use a foto original em alta resolução.
- O logo foi redesenhado em SVG a partir da imagem do perfil. Se a clínica tiver o arquivo
  vetorial oficial (SVG, AI, PDF), substitua os símbolos `#z-mark` e `#z-word` no início
  do `index.html`.

## Para a versão multipágina

`style.css` e `main.js` já são compartilháveis: novas páginas (ex.: `implantes.html`,
`equipe.html`) podem reutilizar header, footer e componentes (`.section`, `.section-title`,
`.btn`, `.t-card`, `.bento__card`, `.reveal`). Os links "Agendar avaliação" dos cards de
tratamento podem passar a apontar para as páginas próprias de cada tratamento.
