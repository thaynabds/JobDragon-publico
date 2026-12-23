package dev.jobdragon.areas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;

import dev.jobdragon.common.error.DomainException;

class AreaCatalogTest {

    @Test
    void arvoreTemAreasDeTiDetalhadaETambemOutrasAreas() {
        assertThat(AreaCatalog.tree()).extracting(AreaCatalog.Node::code)
                .contains("TI", "ADM", "EDU", "SAUDE", "VET", "TEL");
        assertThat(AreaCatalog.names()).containsEntry("TI.DEV.BACK", "Desenvolvedor back-end")
                .containsEntry("VET.SILVESTRE", "Médico veterinário de animais silvestres");
    }

    @Test
    void validaERemoveRepetidosNaOrdemEscolhida() {
        assertThat(AreaCatalog.validate(List.of("TI.DEV.BACK", "ADM", "TI.DEV.BACK", " VET ")))
                .containsExactly("TI.DEV.BACK", "ADM", "VET");
        assertThat(AreaCatalog.validate(null)).isEmpty();
    }

    @Test
    void codigoDesconhecidoEhRecusado() {
        assertThatThrownBy(() -> AreaCatalog.validate(List.of("TI.DEV.NAO-EXISTE")))
                .isInstanceOf(DomainException.class);
        assertThatThrownBy(() -> AreaCatalog.validate(List.of("")))
                .isInstanceOf(DomainException.class);
    }

    @Test
    void limiteDeEscolhasEhRespeitado() {
        List<String> all = new ArrayList<>(AreaCatalog.names().keySet());
        assertThat(all.size()).isGreaterThan(AreaCatalog.MAX_SELECTED);
        assertThatThrownBy(() -> AreaCatalog.validate(all)).isInstanceOf(DomainException.class);
        assertThat(AreaCatalog.validate(all.subList(0, AreaCatalog.MAX_SELECTED))).hasSize(AreaCatalog.MAX_SELECTED);
    }

    @Test
    void gravacaoEhLidaDeVoltaSemPerder() {
        List<String> codes = List.of("TI.DEV", "SAUDE.MED");
        assertThat(AreaCatalog.split(AreaCatalog.join(codes))).isEqualTo(codes);
        assertThat(AreaCatalog.split("")).isEmpty();
        assertThat(AreaCatalog.split(null)).isEmpty();
    }

    @Test
    void filtroDeAreaIncluiProfissoesMasNaoAIrmaOuAPai() {
        List<String> stored = List.of("TI.DEV.BACK");
        assertThat(AreaCatalog.matches(stored, "TI")).isTrue();
        assertThat(AreaCatalog.matches(stored, "TI.DEV")).isTrue();
        assertThat(AreaCatalog.matches(stored, "TI.DEV.BACK")).isTrue();
        assertThat(AreaCatalog.matches(stored, "TI.DEV.FRONT")).isFalse();
        assertThat(AreaCatalog.matches(stored, "TI.DEV.BA")).isFalse();
        assertThat(AreaCatalog.matches(stored, "TI.DADOS")).isFalse();
        assertThat(AreaCatalog.matches(List.of("TI"), "TI.DEV")).isFalse();
        assertThat(AreaCatalog.matches(stored, null)).isTrue();
    }
}
