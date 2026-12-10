package com.yokai.clan.auth;

import java.time.Duration;

import org.springframework.http.HttpHeaders;
import org.springframework.http.client.ClientHttpRequestInterceptor;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.http.converter.FormHttpMessageConverter;
import org.springframework.security.oauth2.client.endpoint.RestClientAuthorizationCodeTokenResponseClient;
import org.springframework.security.oauth2.client.http.OAuth2ErrorResponseErrorHandler;
import org.springframework.security.oauth2.core.http.converter.OAuth2AccessTokenResponseHttpMessageConverter;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestTemplate;

/**
 * 디스코드 API 호출 설정.
 * 디스코드(Cloudflare)는 User-Agent 가 Java 기본값인 요청을 막을 때가 있어서 직접 지정하고,
 * 응답이 늦을 때 무한정 기다리지 않도록 시간 제한을 둔다.
 */
final class DiscordHttp {
    static final String USER_AGENT = "DiscordBot (https://github.com/hoi-82/dokkaebi_yokai_clan_home, 1.0)";

    private DiscordHttp() {}

    private static SimpleClientHttpRequestFactory factory() {
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(Duration.ofSeconds(10));
        f.setReadTimeout(Duration.ofSeconds(20));
        return f;
    }

    /** 429(요청 과다)면 Retry-After 가 5초 이하일 때 한 번만 기다렸다가 다시 보낸다 */
    static final ClientHttpRequestInterceptor RETRY_429 = (req, body, ex) -> {
        ClientHttpResponse res = ex.execute(req, body);
        if (res.getStatusCode().value() != 429) return res;
        double wait;
        try {
            wait = Double.parseDouble(String.valueOf(res.getHeaders().getFirst("Retry-After")));
        } catch (NumberFormatException e) {
            return res;
        }
        if (wait < 0 || wait > 5) return res;
        res.close();
        try {
            Thread.sleep((long) (wait * 1000) + 200);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return ex.execute(req, body);
    };

    /** 인가 코드 → 토큰 교환 */
    static RestClientAuthorizationCodeTokenResponseClient tokenClient() {
        RestClient rest = RestClient.builder()
                .requestFactory(factory())
                .defaultHeader(HttpHeaders.USER_AGENT, USER_AGENT)
                .requestInterceptor(RETRY_429)
                .messageConverters(c -> {
                    c.clear();
                    c.add(new FormHttpMessageConverter());
                    c.add(new OAuth2AccessTokenResponseHttpMessageConverter());
                })
                .defaultStatusHandler(new OAuth2ErrorResponseErrorHandler())
                .build();
        RestClientAuthorizationCodeTokenResponseClient client = new RestClientAuthorizationCodeTokenResponseClient();
        client.setRestClient(rest);
        return client;
    }

    /** 사용자 정보(/users/@me) 조회 */
    static RestTemplate userInfo() {
        RestTemplate rt = new RestTemplate(factory());
        rt.setErrorHandler(new OAuth2ErrorResponseErrorHandler());
        rt.getInterceptors().add((req, body, ex) -> {
            req.getHeaders().set(HttpHeaders.USER_AGENT, USER_AGENT);
            return ex.execute(req, body);
        });
        rt.getInterceptors().add(RETRY_429);
        return rt;
    }
}
