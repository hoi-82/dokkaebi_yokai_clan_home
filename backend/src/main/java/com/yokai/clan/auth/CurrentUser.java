package com.yokai.clan.auth;

import java.util.Optional;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.yokai.clan.common.ApiException;

/** 요청마다 DB에서 계정을 새로 읽어 권한을 확인한다. (세션에는 디스코드 ID만 둔다) */
@Component
public class CurrentUser {
    private final AccountRepository accounts;

    public CurrentUser(AccountRepository accounts) { this.accounts = accounts; }

    public Optional<Account> get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) return Optional.empty();
        return accounts.findByDiscordId(auth.getName());
    }

    public Account require() { return get().orElseThrow(ApiException::unauthorized); }

    public Account requireActive() {
        Account a = require();
        if (!a.active()) throw ApiException.forbidden("문파원만 이용할 수 있습니다.");
        return a;
    }

    public Account requireAdmin() {
        Account a = require();
        if (!a.admin()) throw ApiException.forbidden("문주 · 부문주 · 관리자만 할 수 있습니다.");
        return a;
    }

    public Account requireBus() {
        Account a = require();
        if (!a.canBus()) throw ApiException.forbidden("기사 이상만 할 수 있습니다.");
        return a;
    }
}
