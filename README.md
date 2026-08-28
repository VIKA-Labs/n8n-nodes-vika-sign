# VIKA Sign nodes for n8n

O pacote contém:

- `VIKA Sign`: node de ação, também utilizável como AI Tool, para acordos, participantes, aceite, lotes, templates, contratos e relatórios;
- `VIKA Sign Trigger`: trigger instantâneo com cadastro/remoção automática do webhook e validação HMAC;
- credenciais API key e OAuth2.

Para teste privado, compacte/publice o pacote em um registry npm privado ou instale a pasta com `npm install /caminho/n8n-nodes-vika-sign` em uma instância self-hosted. Em n8n Cloud, a distribuição pública depende de publicação no npm e verificação como community node.

Cada escrita exige uma Idempotency Key fornecida pelo workflow. O tenant não aparece como parâmetro e é sempre derivado da credencial.
