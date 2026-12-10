package com.yokai.clan.common;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.OffsetDateTime;

public final class Fmt {
    private Fmt() {}

    public static Instant instant(Object o) {
        if (o == null) return null;
        if (o instanceof Timestamp t) return t.toInstant();
        if (o instanceof OffsetDateTime t) return t.toInstant();
        if (o instanceof Instant t) return t;
        throw new IllegalArgumentException("시간 형식 아님: " + o.getClass());
    }

    public static Timestamp ts(Instant i) { return i == null ? null : Timestamp.from(i); }
}
