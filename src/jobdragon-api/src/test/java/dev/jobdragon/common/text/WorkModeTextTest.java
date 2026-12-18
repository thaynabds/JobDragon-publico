package dev.jobdragon.common.text;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

import dev.jobdragon.common.domain.WorkMode;

class WorkModeTextTest {

    @Test
    void readsASingleClearModalityFromTheText() {
        assertEquals(WorkMode.REMOTE, WorkModeText.infer(null, null, "This is a Remote – Brazil position"));
        assertEquals(WorkMode.REMOTE, WorkModeText.infer("Desenvolvedor", "São Paulo", "Trabalho 100% remoto"));
        assertEquals(WorkMode.HYBRID, WorkModeText.infer(null, null, "Modelo híbrido, 3 dias na sede"));
        assertEquals(WorkMode.ONSITE, WorkModeText.infer(null, null, "Vaga presencial em Recife"));
        assertEquals(WorkMode.ONSITE, WorkModeText.infer(null, null, "Work on-site in our office"));
    }

    @Test
    void ambiguousOrMissingSignalsStayNull() {
        // Benefícios dizem "hybrid and remote options": o texto não diz qual vale para a vaga.
        assertNull(WorkModeText.infer(null, null, "We offer hybrid and remote options"));
        assertNull(WorkModeText.infer(null, null, "Vaga de backend com Java e Spring"));
        assertNull(WorkModeText.infer(null, null, null));
        assertNull(WorkModeText.infer("", "  ", ""));
    }
}
