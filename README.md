# Hayase PT-BR Subtitles

Extensão inicial para buscar legendas brasileiras usando o addon público OpenSubtitles V3 do Stremio.

## Estado desta primeira versão

- Sem login pessoal e sem API key.
- Filtro para códigos de português brasileiro (`pob`, `pt-br`) e português genérico (`por`, `pt`).
- Busca por IMDb ID.
- Filmes: rota pública de filmes.
- Séries: só consulta quando o runtime fornece temporada e episódio.
- **Limitação conhecida:** a interface `AnimeQuery` documentada pelo Hayase expõe `episode`, mas não documenta um campo `season`. Por segurança, a extensão não presume temporada 1. Por isso, séries/animes podem retornar vazio até adaptarmos o mapeamento à estrutura real entregue pela versão do Hayase instalada.

## Instalação após publicar no GitHub

1. Crie um repositório público chamado `hayase-ptbr-subtitles`.
2. Envie todos os arquivos desta pasta para a raiz do repositório.
3. Em `index.json`, substitua `SEU-USUARIO` pelo seu nome de usuário do GitHub nas URLs `update` e `code`.
4. No Hayase: Settings → Extensions → Repositories → adicione:
   `https://raw.githubusercontent.com/SEU-USUARIO/hayase-ptbr-subtitles/main/index.json`
5. Importe e ative `OpenSubtitles V3 — PT-BR`.

## Teste / diagnóstico

O método `test()` verifica o manifesto público do addon. A busca de legendas depende de o addon aceitar a chamada CORS do Hayase e de haver resultados em português brasileiro para o IMDb ID pesquisado.

## Próximos passos

- Validar o formato real de `AnimeQuery` no Hayase instalado para mapear temporada/episódio sem adivinhação.
- Adicionar fontes públicas adicionais com cobertura PT-BR.
- Separar PT-BR (`pob`) de português genérico (`por`) em duas opções.
- Adicionar cache e deduplicação depois de validar os resultados.

## Referências técnicas

- Hayase extension API: https://wiki.hayase.watch/extensions/development/creating-extensions
- OpenSubtitles V3 Stremio addon: https://opensubtitles-v3.strem.io/manifest.json
- Stremio addon protocol: https://stremio.github.io/stremio-addon-sdk/protocol.html
