package com.yokai.clan.files;

public record StoredFile(long id, String kind, String path, String contentType, long size,
                         Integer width, Integer height, Long uploaderId, Long refId, boolean deleted) {}
