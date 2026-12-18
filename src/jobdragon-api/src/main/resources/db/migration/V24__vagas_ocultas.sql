-- Tirar vagas da lista "Se candidatar a vagas" sem apagá-las: candidaturas e histórico continuam ligados à vaga.
ALTER TABLE job ADD COLUMN oculta_em TIMESTAMP WITH TIME ZONE;
CREATE INDEX job_oculta_em_idx ON job (user_id, oculta_em);
