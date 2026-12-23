# Hyperion — Human Performance

App pessoal de treino (musculação, corrida, evolução). Instalável no iPhone, funciona sem internet e sincroniza com o Supabase.

- `index.html`: o app inteiro
- `sw.js`: service worker (abre offline)
- `supabase-setup.sql`: cria a tabela e a segurança no Supabase (cole no SQL Editor e rode)
- `icons/`: ícones da tela de início

Os dados ficam no celular (localStorage) e numa tabela `hyperion_items` do Supabase protegida por Row Level Security: cada conta só lê e grava os próprios registros.
