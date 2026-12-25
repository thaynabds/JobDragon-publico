package dev.jobdragon;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.zip.CRC32;

import org.junit.jupiter.api.Test;

/**
 * Migração que já foi aplicada em produção não pode mudar: o Flyway compara o checksum e recusa a subida se mudar.
 * O valor abaixo é o checksum que o banco de produção registrou para a V18 (ver issue #454).
 */
class MigracoesAplicadasTest {

    private static final String V18 = "db/migration/V18__meus_dados_e_auditoria.sql";
    private static final int CHECKSUM_REGISTRADO_EM_PRODUCAO = -90348552;

    @Test
    void v18ContinuaIgualAoQueProducaoRegistrou() throws IOException {
        assertThat(checksumFlyway(V18)).isEqualTo(CHECKSUM_REGISTRADO_EM_PRODUCAO);
    }

    /** Mesmo cálculo do Flyway para SQL: CRC32 das linhas, sem as quebras de linha. */
    private static int checksumFlyway(String recurso) throws IOException {
        try (InputStream entrada = MigracoesAplicadasTest.class.getClassLoader().getResourceAsStream(recurso)) {
            assertThat(entrada).as("migração %s", recurso).isNotNull();
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            entrada.transferTo(bytes);
            CRC32 crc = new CRC32();
            for (String linha : bytes.toString(java.nio.charset.StandardCharsets.UTF_8).split("\n", -1)) {
                crc.update(linha.replace("\r", "").getBytes(java.nio.charset.StandardCharsets.UTF_8));
            }
            return (int) crc.getValue();
        }
    }
}
