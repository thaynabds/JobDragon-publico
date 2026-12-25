package dev.jobdragon.identity;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class PersonalTokenPrefixTest {

    private static final String BODY = "a".repeat(43);

    @Test
    void newTokensUseTheJobDragonPrefix() {
        assertThat(PersonalTokenService.PREFIX).isEqualTo("jobdragon_");
        assertThat(PersonalTokenService.hasPersonalPrefix(PersonalTokenService.PREFIX + BODY)).isTrue();
    }

    @Test
    void tokensIssuedBeforeTheRenameStillRouteToThePersonalValidator() {
        assertThat(PersonalTokenService.hasPersonalPrefix("jdq_" + BODY)).isTrue();
    }

    @Test
    void otherPrefixesAndEmptyValuesGoToTheJwtValidator() {
        assertThat(PersonalTokenService.hasPersonalPrefix("eyJhbGciOiJIUzI1NiJ9.payload.signature")).isFalse();
        assertThat(PersonalTokenService.hasPersonalPrefix("jdx_" + BODY)).isFalse();
        assertThat(PersonalTokenService.hasPersonalPrefix("")).isFalse();
        assertThat(PersonalTokenService.hasPersonalPrefix(null)).isFalse();
    }
}
