# RLS é a fronteira de acesso

Cada conta só alcança os próprios registros porque o Postgres recusa o resto, via Row Level Security e `auth.uid()`. A interface e o middleware apenas encaminham; não são a autorização.

A alternativa era uma API própria que filtrasse `user_id` no servidor. Ela seria mais fácil de furar num endpoint novo e duplicaria o que o banco já pode garantir. O custo desta escolha é o acoplamento ao Supabase Auth: trocar o provedor de identidade exige refazer as políticas.
