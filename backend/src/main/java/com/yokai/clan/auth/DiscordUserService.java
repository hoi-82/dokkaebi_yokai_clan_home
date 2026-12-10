package com.yokai.clan.auth;

import java.util.Map;

import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import com.yokai.clan.common.AppProperties;

/** 디스코드 사용자 정보(/users/@me)를 받아 계정을 만들거나 갱신한다. */
@Service
public class DiscordUserService extends DefaultOAuth2UserService {
    private final AccountRepository accounts;
    private final AppProperties props;

    public DiscordUserService(AccountRepository accounts, AppProperties props) {
        this.accounts = accounts;
        this.props = props;
        setRestOperations(DiscordHttp.userInfo());
    }

    @Override
    public OAuth2User loadUser(OAuth2UserRequest req) throws OAuth2AuthenticationException {
        OAuth2User user = super.loadUser(req);
        Map<String, Object> a = user.getAttributes();
        String id = String.valueOf(a.get("id"));
        Object global = a.get("global_name");
        String name = global != null ? String.valueOf(global) : String.valueOf(a.get("username"));
        Object avatar = a.get("avatar");
        accounts.upsertFromDiscord(id, name, avatar == null ? null : String.valueOf(avatar), props.bootstrapIds().contains(id));
        return user;
    }
}
