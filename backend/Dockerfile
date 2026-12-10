# ── 빌드 ──
FROM gradle:8.14-jdk21 AS build
WORKDIR /src
COPY settings.gradle build.gradle ./
RUN gradle dependencies -q --no-daemon > /dev/null 2>&1 || true
COPY src ./src
RUN gradle bootJar -q --no-daemon

# ── 실행 (ARM64 / AMD64 공통) ──
FROM eclipse-temurin:21-jre-noble
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-kor tesseract-ocr-eng curl \
 && rm -rf /var/lib/apt/lists/*
RUN useradd -r -u 1001 app && mkdir -p /data/uploads && chown -R app /data
WORKDIR /app
COPY --from=build /src/build/libs/app.jar app.jar
USER app
ENV TZ=Asia/Seoul UPLOAD_DIR=/data/uploads JAVA_OPTS="-Xms128m -Xmx512m"
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 CMD curl -fs localhost:8080/actuator/health || exit 1
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
