package com.yokai.clan.auth;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.function.Supplier;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.CsrfTokenRequestHandler;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;
import org.springframework.util.StringUtils;

import com.yokai.clan.common.AppProperties;
import com.yokai.clan.common.Roles;

@Configuration
public class SecurityConfig {
    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    SecurityFilterChain chain(HttpSecurity http, DiscordUserService users, AccountRepository accounts,
                              AppProperties props, SecurityContextRepository repo) throws Exception {
        CookieCsrfTokenRepository csrfRepo = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepo.setCookieCustomizer(c -> c.path("/").sameSite("Lax"));
        http
            // 권한은 컨트롤러에서 CurrentUser로 확인한다
            .authorizeHttpRequests(a -> a.anyRequest().permitAll())
            .securityContext(s -> s.securityContextRepository(repo))
            .csrf(c -> c.csrfTokenRepository(csrfRepo).csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
                    .ignoringRequestMatchers("/actuator/**"))
            .oauth2Login(o -> o
                    .tokenEndpoint(t -> t.accessTokenResponseClient(DiscordHttp.tokenClient()))
                    .userInfoEndpoint(u -> u.userService(users))
                    .successHandler((req, res, auth) -> {
                        String target = accounts.findByDiscordId(auth.getName())
                                .filter(acc -> Roles.ACTIVE.equals(acc.status())).isPresent() ? "/" : "/join";
                        res.sendRedirect(props.frontend() + target);
                    })
                    .failureHandler((req, res, ex) -> {
                        // 실패 이유를 서버 로그(Render Logs)에 남기고, 화면에는 오류 코드만 넘긴다
                        String code = ex instanceof OAuth2AuthenticationException oe ? oe.getError().getErrorCode() : "login_failed";
                        log.warn("디스코드 로그인 실패 [{}]: {}", code, ex.getMessage(), ex.getCause());
                        res.sendRedirect(props.frontend() + "/login?error=" + URLEncoder.encode(code, StandardCharsets.UTF_8));
                    }))
            .logout(l -> l.logoutUrl("/api/auth/logout")
                    .logoutSuccessHandler((req, res, auth) -> res.setStatus(HttpServletResponse.SC_NO_CONTENT)))
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .requestCache(rc -> rc.disable())
            .formLogin(f -> f.disable())
            .httpBasic(b -> b.disable());
        return http.build();
    }

    /** SPA용 CSRF: 쿠키(XSRF-TOKEN)의 값을 헤더(X-XSRF-TOKEN)로 돌려보내는 방식 */
    static final class SpaCsrfTokenRequestHandler implements CsrfTokenRequestHandler {
        private final CsrfTokenRequestHandler plain = new CsrfTokenRequestAttributeHandler();
        private final CsrfTokenRequestHandler xor = new XorCsrfTokenRequestAttributeHandler();

        @Override
        public void handle(HttpServletRequest request, HttpServletResponse response, Supplier<CsrfToken> csrfToken) {
            xor.handle(request, response, csrfToken);
            csrfToken.get(); // 쿠키를 항상 내려보낸다
        }

        @Override
        public String resolveCsrfTokenValue(HttpServletRequest request, CsrfToken csrfToken) {
            String header = request.getHeader(csrfToken.getHeaderName());
            return (StringUtils.hasText(header) ? plain : xor).resolveCsrfTokenValue(request, csrfToken);
        }
    }
}
