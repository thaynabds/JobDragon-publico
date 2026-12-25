-- Tipo da oportunidade (concurso, hackathon, bootcamp, trainee, programa) e áreas escolhidas (códigos de dev.jobdragon.areas).
alter table contest add column kind varchar(20) not null default 'CONCURSO';
alter table contest add column areas varchar(1000) not null default '';
create index idx_contest_user_kind on contest (user_id, kind);

-- Áreas e profissões de interesse no perfil: usadas para filtrar concursos e pré-indicar campos de inscrição.
alter table profile add column areas varchar(1000) not null default '';
